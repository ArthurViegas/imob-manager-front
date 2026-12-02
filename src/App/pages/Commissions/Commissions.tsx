import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Table, Button, Row, Col, Typography, Tooltip, Card, Select, DatePicker, Space } from 'antd'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import { getCommissions, deleteCommission, Commission } from '../../../services/commissionService'
import { getCustomers, Customer } from '../../../services/customerService'
import { getBrokers } from '../../../services/userService'
import { getCompanies, Company } from '../../../services/companyService'
import { getProperties, Property } from '../../../services/propertyService'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import { formatBRL } from '../../common/helpers'
import type { PagedResult } from '../../../interfaces/PagedResult'
import type { CommissionSearchParameter } from '../../../interfaces/CommissionSearchParameter'
import './CommissionsTableOverrides.css'
import CustomerModal from '../../components/modais/CustomerForm'
import CommissionForm, { CommissionFormRef } from '../../components/modais/CommissionForm'
import CommissionDetails from '../../components/modais/CommissionDetails'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'
import { CommissionPaymentStatusBadge } from '../../components/commission-payment-status'
import { EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useUiFeedback } from '../../../hooks/useUiFeedback'

const { Title } = Typography
const { RangePicker } = DatePicker

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-'

const getCommissionDisplayDate = (commission: Commission) =>
  commission.commissionDate ?? commission.createdAt

// ===== Group helpers =====
const monthKeyFromIso = (iso?: string) => {
  if (!iso) return 'unknown'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'unknown'
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}` // yyyy-MM
}

const monthLabelFromKey = (key: string) => {
  if (key === 'unknown') return 'Sem data'
  const [yStr, mStr] = key.split('-')
  const y = Number(yStr)
  const m = Number(mStr)
  const d = new Date(y, (m || 1) - 1, 1)
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
}

type MonthGroupRow = {
  id: string
  __type: 'month'
  monthKey: string
  title: string
  count: number
  totalVgv: number
  totalSaleCommission: number
  totalBrokerCommission: number
  totalRealStateCommission: number
  rows: Commission[]
}

const CommissionsManagement: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const isAdmin = user?.profileType === ProfileType.ADMIN || user?.profileType === ProfileType.REGIONAL_MASTER
  const isBroker = user?.profileType === ProfileType.BROKER

  const commissionFormRef = useRef<CommissionFormRef>(null)

  const [commissions, setCommissions] = useState<Commission[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [brokers, setBrokers] = useState<{ id: string; name: string }[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [customerModalOpen, setCustomerModalOpen] = useState(false)
  const [editingCommission, setEditingCommission] = useState<Commission | null>(null)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [filter, setFilter] = useState<CommissionSearchParameter>({
    page: 1,
    pageSize: 1000,
    orderBy: 'CREATEDAT',
    isDesc: true,
  })

  const [selectedCommission, setSelectedCommission] = useState<Commission | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  const [searchParams] = useSearchParams()

  // Deep link from the sales kanban ("Comissão Gerada"): filter the list by
  // the sale and open the commission details modal directly.
  useEffect(() => {
    const saleId = searchParams.get('saleId')
    if (!saleId) return

    setFilter(current => ({ ...current, page: 1, saleId }))
    setPagination(current => ({ ...current, current: 1 }))

    getCommissions({ saleId, page: 1, pageSize: 1 })
      .then((paged) => {
        const commission = paged.rows[0]
        if (commission) {
          setSelectedCommission(commission)
          setDetailModalOpen(true)
        }
      })
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const filterToUse = isBroker && user?.id ? { ...filter, brokerId: user.id } : filter
        const paged: PagedResult<Commission> = await getCommissions(filterToUse)
        setCommissions(paged.rows)
        setPagination(prev => ({ ...prev, total: paged.rowCount }))
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [filter, isBroker, user?.id])

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const custs = await getCustomers()
        setCustomers(custs)
      } catch (e) {
        console.error(e)
      }
    }
    fetchCustomers()
  }, [])

  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const [brokerList, companyList, propertyList] = await Promise.all([
          getBrokers(),
          getCompanies(),
          getProperties(),
        ])
        setBrokers(brokerList)
        setCompanies(companyList)
        setProperties(propertyList)
      } catch (e) {
        console.error(e)
      }
    }
    fetchFilterOptions()
  }, [])

  const handlePeriodChange = (values: null | [Dayjs | null, Dayjs | null]) => {
    const [start, end] = values ?? []
    setFilter(current => ({
      ...current,
      page: 1,
      startDate: start ? start.startOf('day').toISOString() : undefined,
      endDate: end ? end.endOf('day').toISOString() : undefined,
    }))
    setPagination(current => ({ ...current, current: 1 }))
  }

  const clearFilters = () => {
    setFilter(current => ({
      page: 1,
      pageSize: current.pageSize,
      orderBy: current.orderBy,
      isDesc: current.isDesc,
    }))
    setPagination(current => ({ ...current, current: 1 }))
  }

  const selectedPeriod: [Dayjs | null, Dayjs | null] | undefined =
    filter.startDate || filter.endDate
      ? [filter.startDate ? dayjs(filter.startDate) : null, filter.endDate ? dayjs(filter.endDate) : null]
      : undefined

  const handleEdit = async (commission: Commission) => {
    if (isBroker && commission.userId !== user?.id) {
      ui.warning('Você só pode editar suas próprias comissões')
      return
    }
    setEditingCommission(commission)
    setModalOpen(true)
  }

  const handleOpenModal = () => {
    setEditingCommission(null)
    setModalOpen(true)
  }

  const handleTableChange = (pag: any) => {
    setPagination({ ...pagination, current: pag.current, pageSize: pag.pageSize })
    setFilter(f => ({ ...f, page: pag.current, pageSize: pag.pageSize }))
  }

  const handleOpenCustomerModal = () => {
    setCustomerModalOpen(true)
  }

  const handleOpenDetails = (commission: Commission) => {
    setSelectedCommission(commission)
    setDetailModalOpen(true)
  }

  const handleDelete = (commission: Commission) => {
    if (!isAdmin) return
    const id = commission.id ? String(commission.id) : ''
    if (!id) return

    ui.confirm({
      title: 'Excluir comissão permanentemente',
      content: 'Esta ação remove a comissão e todos os pagamentos vinculados do banco e não pode ser desfeita. A venda vinculada (se houver) será mantida.',
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteCommission(id)
          ui.success('Comissão excluída com sucesso')
          setDetailModalOpen(false)
          setSelectedCommission(null)

          const filterToUse = isBroker && user?.id ? { ...filter, brokerId: user.id } : filter
          const paged = await getCommissions(filterToUse)
          setCommissions(paged.rows)
          setPagination(prev => ({ ...prev, total: paged.rowCount }))
        } catch (e: any) {
          ui.error(e?.response?.data?.message || 'Erro ao excluir comissão')
        }
      },
    })
  }

  const handleCommissionSaved = async (_commission: Commission) => {
    const filterToUse = isBroker && user?.id ? { ...filter, brokerId: user.id } : filter
    const updatedData = await getCommissions(filterToUse)
    setCommissions(updatedData.rows)
    setModalOpen(false)
    setEditingCommission(null)
  }

  const handleCustomerSaved = (customer: Customer) => {
    setCustomers(prev => {
      const filtered = prev.filter(c => c.id !== customer.id)
      return [customer, ...filtered]
    })
    setCustomerModalOpen(false)

    if (commissionFormRef.current) {
      commissionFormRef.current.handleNewCustomerAdded(customer)
    }
  }

  // ===== Group commissions by month =====
  const groupedRows: MonthGroupRow[] = useMemo(() => {
    const map = new Map<string, Commission[]>()
    for (const c of commissions) {
      const key = monthKeyFromIso(getCommissionDisplayDate(c))
      map.set(key, [...(map.get(key) ?? []), c])
    }

    const monthKeys = Array.from(map.keys()).sort((a, b) => b.localeCompare(a))

    return monthKeys.map((key) => {
      const rows = map.get(key) ?? []
      const totalVgv = rows.reduce((sum, r) => sum + (r.vgv ?? 0), 0)
      const totalSaleCommission = rows.reduce((sum, r) => sum + (r.saleCommission ?? 0), 0)
      const totalBrokerCommission = rows.reduce((sum, r) => sum + (r.brokerCommission ?? 0), 0)
      const totalRealStateCommission = rows.reduce((sum, r) => sum + (r.realStateCommission ?? 0), 0)

      return {
        id: `month-${key}`,
        __type: 'month',
        monthKey: key,
        title: monthLabelFromKey(key),
        count: rows.length,
        totalVgv,
        totalSaleCommission,
        totalBrokerCommission,
        totalRealStateCommission,
        rows,
      }
    })
  }, [commissions])

  // Expand first row on load
  useEffect(() => {
    if (groupedRows.length > 0) {
      setExpandedRowKeys([groupedRows[0].id])
    }
  }, [groupedRows])

  // ===== Inner (expanded) columns: your normal commission table =====
  const commissionColumns = useMemo(() => {
    return [
      {
        title: 'Data',
        dataIndex: 'commissionDate',
        key: 'commissionDate',
        render: (_: string | undefined, record: Commission) => formatDate(getCommissionDisplayDate(record)),
      },
      ...(isAdmin
        ? [
            {
              title: 'Corretor',
              dataIndex: ['user', 'name'],
              key: 'user',
              render: (_: any, record: Commission) => record.user?.name || '-',
            },
          ]
        : []),
      {
        title: 'Cliente',
        dataIndex: ['customer', 'name'],
        key: 'customer',
        render: (_: any, record: Commission) => record.customer?.name || '-',
      },
      {
        title: 'Empreendimento',
        dataIndex: ['property', 'name'],
        key: 'property',
        render: (_: any, record: Commission) => record.property?.name || '-',
      },
      {
        title: 'VGV',
        dataIndex: 'vgv',
        key: 'vgv',
        render: (value: number) => formatBRL(value),
      },
      ...(isAdmin
        ? [
            {
              title: 'Comissão Total',
              key: 'saleCommission',
              render: (_: any, record: Commission) => formatBRL(record.saleCommission ?? 0),
            },
          ]
        : []),
      {
        title: 'Comissão Corretor',
        key: 'brokerCommission',
        render: (_: any, record: Commission) => formatBRL(record.brokerCommission ?? 0),
      },
      ...(isAdmin
        ? [
            {
              title: 'Comissão Imobiliária',
              key: 'realStateCommission',
              render: (_: any, record: Commission) => formatBRL(record.realStateCommission ?? 0),
            },
          ]
        : []),
      {
        title: 'Status Pagamento',
        key: 'paymentStatus',
        render: (_: any, record: Commission) => (
          <CommissionPaymentStatusBadge
            paymentStatus={record.paymentStatus || 0}
            totalAmount={record.brokerCommission || 0}
            paidAmount={record.paidAmount || 0}
            remainingAmount={record.remainingAmount || 0}
            variant="compact"
            size="small"
          />
        ),
      },
      {
        title: 'Ações',
        key: 'actions',
        render: (_: any, record: Commission) => (
          <div style={{ display: 'flex', gap: 8 }}>
            <Tooltip title="Detalhes">
              <Button
                type="text"
                icon={<EyeOutlined />}
                onClick={() => handleOpenDetails(record)}
                aria-label="Detalhes"
              />
            </Tooltip>

            {(isAdmin || (isBroker && record.userId === user?.id)) && (
              <Tooltip title="Editar">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  aria-label="Editar"
                />
              </Tooltip>
            )}

            {isAdmin && (
              <Tooltip title="Excluir">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record)}
                  aria-label="Excluir"
                />
              </Tooltip>
            )}
          </div>
        ),
      },
    ]
  }, [isAdmin, isBroker, user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // ===== Outer (collapsed) table columns: ONLY a summary row (no headers) =====
  const monthSummaryColumns = useMemo(() => {
    return [
      {
        key: 'summary',
        render: (_: any, record: MonthGroupRow) => (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, width: '100%' }}>
            <div style={{ fontWeight: 700, textTransform: 'capitalize' }}>
              {record.title} — {record.count} comissões
            </div>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <span>
                <strong>VGV:</strong> {formatBRL(record.totalVgv)}
              </span>
              {isAdmin && (
                <span>
                  <strong>Total:</strong> {formatBRL(record.totalSaleCommission)}
                </span>
              )}
              <span>
                <strong>Corretor:</strong> {formatBRL(record.totalBrokerCommission)}
              </span>
              {isAdmin && (
                <span>
                  <strong>Imob.:</strong> {formatBRL(record.totalRealStateCommission)}
                </span>
              )}
            </div>
          </div>
        ),
      },
    ]
  }, [isAdmin])

  const handleFetchAllCommissions = async () => {
    setLoading(true)
    try {
      const allFilter: CommissionSearchParameter = {
        ...filter,
        page: 1,
        pageSize: 1000,
        ...(isBroker && user?.id ? { brokerId: user.id } : {}),
      }

      const paged: PagedResult<Commission> = await getCommissions(allFilter)
      setCommissions(paged.rows)
      setPagination(prev => ({
        ...prev,
        total: paged.rowCount,
        current: 1,
        pageSize: allFilter.pageSize || 10,
      }))
      setFilter(allFilter)

      ui.success(`Foram carregadas ${paged.rowCount} comissões`)
    } catch (e) {
      console.error(e)
      ui.error('Erro ao buscar comissões')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap style={{ width: '100%' }}>
          {isAdmin && (
            <Select
              allowClear
              showSearch
              placeholder="Corretor"
              optionFilterProp="label"
              style={{ minWidth: 190 }}
              value={filter.brokerId}
              options={[...brokers]
                .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
                .map(broker => ({ value: broker.id, label: broker.name }))}
              onChange={brokerId => {
                setFilter(current => ({ ...current, page: 1, brokerId: brokerId || undefined }))
                setPagination(current => ({ ...current, current: 1 }))
              }}
            />
          )}
          <Select
            allowClear
            showSearch
            placeholder="Construtora"
            optionFilterProp="label"
            style={{ minWidth: 190 }}
            value={filter.companyName}
            options={[...companies]
              .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
              .map(company => ({ value: company.name, label: company.name }))}
            onChange={companyName => {
              setFilter(current => ({ ...current, page: 1, companyName: companyName || undefined }))
              setPagination(current => ({ ...current, current: 1 }))
            }}
          />
          <Select
            allowClear
            showSearch
            placeholder="Empreendimento"
            optionFilterProp="label"
            style={{ minWidth: 220 }}
            value={filter.propertyName}
            options={[...properties]
              .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
              .map(property => ({ value: property.name, label: property.name }))}
            onChange={propertyName => {
              setFilter(current => ({ ...current, page: 1, propertyName: propertyName || undefined }))
              setPagination(current => ({ ...current, current: 1 }))
            }}
          />
          <Select
            allowClear
            showSearch
            placeholder="Cidade"
            optionFilterProp="label"
            style={{ minWidth: 170 }}
            value={filter.cityName}
            options={Array.from(new Set(
              properties
                .map(property => property.city?.trim())
                .filter((city): city is string => Boolean(city))
            ))
              .sort()
              .map(city => ({ value: city, label: city }))}
            onChange={cityName => {
              setFilter(current => ({ ...current, page: 1, cityName: cityName || undefined }))
              setPagination(current => ({ ...current, current: 1 }))
            }}
          />
          <RangePicker
            value={selectedPeriod}
            format="DD/MM/YYYY"
            placeholder={['Data inicial', 'Data final']}
            onChange={handlePeriodChange}
          />
          <Button onClick={clearFilters}>Limpar filtros</Button>
        </Space>
      </Card>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button onClick={handleFetchAllCommissions}>Buscar Todas</Button>
          </div>
        </Col>
      </Row>

      {/* OUTER TABLE (month rows only) */}
      <Table<MonthGroupRow>
        rowKey="id"
        columns={monthSummaryColumns}
        dataSource={groupedRows}
        loading={loading}
        pagination={false}
        showHeader={false}
        expandable={{
          expandedRowKeys,
          onExpand: (expanded, record) => {
            setExpandedRowKeys((prev) =>
              expanded ? [...prev, record.id] : prev.filter((key) => key !== record.id)
            )
          },
          expandRowByClick: true,
          rowExpandable: () => true,
          expandedRowRender: (group) => (
            <Table<Commission>
              rowKey={(r) => String(r.id)}
              columns={commissionColumns}
              dataSource={group.rows}
              pagination={false}
              size="small"
              onRow={(record) => ({
                onDoubleClick: () => handleOpenDetails(record),
                style: { cursor: 'pointer' },
              })}
            />
          ),
        }}
        onRow={() => ({
          style: { cursor: 'pointer' },
        })}
        getPopupContainer={() => document.body}
        style={{ zIndex: 1100 }}
      />

      <CommissionForm
        ref={commissionFormRef}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false)
          setEditingCommission(null)
        }}
        onSaved={handleCommissionSaved}
        initialValues={editingCommission}
        currentUser={user}
        onOpenCustomerModal={handleOpenCustomerModal}
        onCustomerAdded={(customer) => setCustomers(prev => [customer, ...prev])}
      />

      <CommissionDetails
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        commission={selectedCommission}
        onEdit={handleEdit}
      />

      <CustomerModal
        open={customerModalOpen}
        onCancel={() => setCustomerModalOpen(false)}
        onSaved={handleCustomerSaved}
      />

      {/* Manual commission entry point intentionally disabled. */}
      {/* The CommissionForm implementation is preserved for future use or edit flows. */}
    </>
  )
}

export default CommissionsManagement