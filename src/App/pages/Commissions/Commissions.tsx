import React, { useEffect, useState, useRef } from 'react'
import { Table, Button, message, Row, Col, Typography, Tooltip } from 'antd'
import { getCommissions, Commission } from '../../../services/commissionService'
import { getCustomers, Customer } from '../../../services/customerService'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import { formatBRL } from '../../common/helpers'
import type { PagedResult } from '../../../interfaces/PagedResult'
import type { CommissionSearchParameter } from '../../../interfaces/CommissionSearchParameter'
import './CommissionsTableOverrides.css'
import CustomerModal from '../../components/modais/CustomerForm'
import CommissionForm, { CommissionFormRef } from '../../components/modais/CommissionForm'
import CommissionDetails from '../../components/modais/CommissionDetails'
import { EyeOutlined, EditOutlined } from '@ant-design/icons'

const { Title } = Typography

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-'

const CommissionsManagement: React.FC = () => {
  const { user } = useAuth()
  const isAdmin = user?.profileType === ProfileType.ADMIN
  const isBroker = user?.profileType === ProfileType.BROKER

  const commissionFormRef = useRef<CommissionFormRef>(null)

  const [commissions, setCommissions] = useState<Commission[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [customerModalOpen, setCustomerModalOpen] = useState(false)
  const [editingCommission, setEditingCommission] = useState<Commission | null>(null)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [filter, setFilter] = useState<CommissionSearchParameter>({
    page: 1,
    pageSize: 10,
    orderBy: 'CREATEDAT',
    isDesc: true,
    name: '',
    email: '',
  })

  const [selectedCommission, setSelectedCommission] = useState<Commission | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const filterToUse = isBroker && user?.id
          ? { ...filter, brokerId: user.id }
          : filter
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

  const handleEdit = async (commission: Commission) => {
    if (isBroker && commission.userId !== user?.id) {
      message.warning('Você só pode editar suas próprias comissões')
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

  const handleCommissionSaved = async (commission: Commission) => {
    const filterToUse = isBroker && user?.id
      ? { ...filter, brokerId: user.id }
      : filter
    const updatedData = await getCommissions(filterToUse)
    setCommissions(updatedData.rows)
    setModalOpen(false)
    setEditingCommission(null)
  }

  const handleCustomerSaved = (customer: Customer) => {
    console.log('Cliente salvo na tela principal:', customer)
    // Atualiza a lista de clientes no estado da página
    setCustomers(prev => {
      const filtered = prev.filter(c => c.id !== customer.id)
      return [customer, ...filtered]
    })
    setCustomerModalOpen(false)
    
    // Chama o método do CommissionForm através da ref
    if (commissionFormRef.current) {
      commissionFormRef.current.handleNewCustomerAdded(customer)
    }
  }

  const columns = (onEdit: (commission: Commission) => void, isAdmin: boolean, isBroker: boolean) => {
    return [
      {
        title: 'Data',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (value: string) => formatDate(value)
      },
      ...(isAdmin ? [{
        title: 'Corretor',
        dataIndex: ['user', 'name'],
        key: 'user',
        render: (_: any, record: Commission) => record.user?.name || '-'
      }] : []),
      {
        title: 'Cliente',
        dataIndex: ['customer', 'name'],
        key: 'customer',
        render: (_: any, record: Commission) => record.customer?.name || '-'
      },
      {
        title: 'Empreendimento',
        dataIndex: ['property', 'name'],
        key: 'property',
        render: (_: any, record: Commission) => record.property?.name || '-'
      },
      {
        title: 'VGV',
        dataIndex: 'vgv',
        key: 'vgv',
        render: (value: number) => formatBRL(value)
      },
      {
        title: 'Comissão Total',
        dataIndex: 'SaleCommission',
        key: 'saleCommission',
        render: (_: any, record: Commission) => formatBRL(record.saleCommission ?? 0)
      },
      {
        title: 'Comissão Corretor',
        dataIndex: 'BrokerCommission',
        key: 'brokerCommission',
        render: (_: any, record: Commission) => formatBRL(record.brokerCommission ?? 0)
      },
      {
        title: 'Comissão Imobiliária',
        dataIndex: 'RealStateCommission',
        key: 'realStateCommission',
        render: (_: any, record: Commission) => formatBRL(record.realStateCommission ?? 0)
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
                  onClick={() => onEdit(record)}
                  aria-label="Editar"
                />
              </Tooltip>
            )}
          </div>
        )
      }
    ]
  }

  const handleFetchAllCommissions = async () => {
    setLoading(true)
    try {
      const allFilter: CommissionSearchParameter = {
        ...filter,
        page: 1,
        pageSize: 1000,
        name: '',
        email: '',
        ...(isBroker && user?.id ? { brokerId: user.id } : {})
      }
      const paged: PagedResult<Commission> = await getCommissions(allFilter)
      setCommissions(paged.rows)
      setPagination(prev => ({ ...prev, total: paged.rowCount, current: 1, pageSize: allFilter.pageSize || 10 }))
      setFilter(allFilter)
      message.success(`Foram carregadas ${paged.rowCount} comissões`)
    } catch (e) {
      console.error(e)
      message.error('Erro ao buscar comissões')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4}>Comissões</Title>
        </Col>
        <Col>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button onClick={handleFetchAllCommissions}>Buscar Todas</Button>
            {(isAdmin || isBroker) && <Button onClick={handleOpenModal}>Cadastrar Comissão</Button>}
          </div>
        </Col>
      </Row>

      <Table<Commission>
        rowKey="id"
        columns={columns(handleEdit, isAdmin, isBroker)}
        dataSource={commissions}
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
        }}
        onChange={handleTableChange}
        getPopupContainer={() => document.body}
        style={{ zIndex: 1100 }}
        onRow={(record) => ({
          onDoubleClick: () => handleOpenDetails(record),
          style: { cursor: 'pointer' }
        })}
      />

      <CommissionForm
        ref={commissionFormRef}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingCommission(null) }}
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
    </>
  )
}

export default CommissionsManagement