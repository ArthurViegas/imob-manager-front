import React, { useEffect, useState, useMemo } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, PointerSensor, useSensor, useSensors, useDroppable } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Input, Select, Button, Modal, Descriptions, Tag, Empty, Spin, Form, InputNumber, message } from 'antd'
import { MagnifyingGlass, Funnel } from '@phosphor-icons/react'
import { Sale, SaleStatus, SALE_STATUS_LABELS, SALE_STATUS_COLORS } from '../../../types/sale'
import { getSales, updateSaleStatus, generateCommissionFromSale } from '../../../services/saleService'
import SaleCard from '../../components/SaleCard/SaleCard'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

const STATUS_ORDER: SaleStatus[] = [
  SaleStatus.Created,
  SaleStatus.ContractPreparation,
  SaleStatus.ContractSigned,
  SaleStatus.AwaitingCommission,
  SaleStatus.Completed,
  SaleStatus.Cancelled,
]

interface SalesKanbanColumnContentProps {
  status: SaleStatus
  sales: Sale[]
  onViewDetails: (sale: Sale) => void
}

const SalesKanbanColumnContent: React.FC<SalesKanbanColumnContentProps> = ({ status, sales, onViewDetails }) => {
  const { setNodeRef } = useDroppable({ id: status })

  return (
    <div
      ref={setNodeRef}
      style={{
        flex: 1,
        overflowY: 'auto',
        minHeight: '100px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
      }}
    >
      <SortableContext items={sales.map((s) => s.id)} strategy={verticalListSortingStrategy}>
        {sales.map((sale) => (
          <SaleCard
            key={sale.id}
            sale={sale}
            onClick={onViewDetails}
            disabled={sale.status === SaleStatus.Completed || sale.status === SaleStatus.Cancelled}
          />
        ))}
      </SortableContext>
    </div>
  )
}

const SalesKanban: React.FC = () => {
  const ui = useUiFeedback()
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [customerFilter, setCustomerFilter] = useState<string>('')
  const [propertyFilter, setPropertyFilter] = useState<string>('')
  const [brokerFilter, setBrokerFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<SaleStatus | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [generatingCommission, setGeneratingCommission] = useState(false)
  const [commissionForm] = Form.useForm()

  // Configure sensors to prevent micro-drags from clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before drag starts
      },
    })
  )

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase()
        const matchesSearch =
          sale.customerName?.toLowerCase().includes(term) ||
          sale.propertyName?.toLowerCase().includes(term) ||
          sale.brokerName?.toLowerCase().includes(term)
        if (!matchesSearch) return false
      }

      if (customerFilter && sale.customerName?.toLowerCase().includes(customerFilter.toLowerCase()) === false) {
        return false
      }

      if (propertyFilter && sale.propertyName?.toLowerCase().includes(propertyFilter.toLowerCase()) === false) {
        return false
      }

      if (brokerFilter && sale.brokerName?.toLowerCase().includes(brokerFilter.toLowerCase()) === false) {
        return false
      }

      if (statusFilter !== null && sale.status !== statusFilter) return false

      return true
    })
  }, [sales, searchTerm, customerFilter, propertyFilter, brokerFilter, statusFilter])

  const salesByStatus = useMemo(() => {
    const grouped: Record<SaleStatus, Sale[]> = {
      [SaleStatus.Created]: [],
      [SaleStatus.ContractPreparation]: [],
      [SaleStatus.ContractSigned]: [],
      [SaleStatus.AwaitingCommission]: [],
      [SaleStatus.Completed]: [],
      [SaleStatus.Cancelled]: [],
    }

    filteredSales.forEach((sale) => {
      if (grouped[sale.status]) {
        grouped[sale.status].push(sale)
      }
    })

    return grouped
  }, [filteredSales])

  const loadSales = async () => {
    setLoading(true)
    try {
      const data = await getSales()
      setSales(data)
    } catch (error) {
      ui.error('Erro ao carregar vendas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSales()
  }, [])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const activeSale = sales.find((s) => s.id === activeId)
    if (!activeSale) return

    // Prevent dragging completed or cancelled sales
    if (activeSale.status === SaleStatus.Completed || activeSale.status === SaleStatus.Cancelled) {
      return
    }

    const overSale = sales.find((s) => s.id === overId)

    const targetStatus = overSale
      ? overSale.status
      : (Number(overId) as SaleStatus)

    if (Number.isNaN(targetStatus)) return

    // Prevent moving to Cancelled via drag
    if (targetStatus === SaleStatus.Cancelled) {
      return
    }

    const activeIndex = sales.findIndex((s) => s.id === activeId)
    const overIndex = sales.findIndex((s) => s.id === overId)

    const isSameColumnMove = activeSale.status === targetStatus

    if (isSameColumnMove) {
      if (overIndex === -1 || activeIndex === -1 || activeIndex === overIndex) return
      setSales((prev) => arrayMove(prev, activeIndex, overIndex))
      return
    }

    const newStatus = targetStatus

    const previousSales = [...sales]

    setSales((prev) =>
      prev.map((sale) =>
        sale.id === activeId ? { ...sale, status: newStatus } : sale
      )
    )

    try {
      await updateSaleStatus(activeId, newStatus)
      ui.success('Status atualizado com sucesso')
    } catch (error) {
      setSales(previousSales)
      ui.error('Erro ao atualizar status')
    }
  }

  const handleViewDetails = (sale: Sale) => {
    setSelectedSale(sale)
    setDetailsModalOpen(true)
  }

  const handleStatusChange = async (newStatus: SaleStatus) => {
    if (!selectedSale) return

    // Prevent moving completed sales backwards
    if (selectedSale.status === SaleStatus.Completed && newStatus !== SaleStatus.Completed) {
      ui.warning('Vendas finalizadas não podem ter o status alterado')
      return
    }

    const previousSales = [...sales]

    setSales((prev) =>
      prev.map((sale) =>
        sale.id === selectedSale.id ? { ...sale, status: newStatus } : sale
      )
    )

    try {
      await updateSaleStatus(selectedSale.id, newStatus)
      setSelectedSale({ ...selectedSale, status: newStatus })
      ui.success('Status atualizado com sucesso')
    } catch (error) {
      setSales(previousSales)
      ui.error('Erro ao atualizar status')
    }
  }

  const handleGenerateCommission = async (values: any) => {
    if (!selectedSale?.id) return

    setGeneratingCommission(true)
    try {
      await generateCommissionFromSale(selectedSale.id, values)
      
      // Update sale status to Completed
      await updateSaleStatus(selectedSale.id, SaleStatus.Completed)
      
      setSales((prev) =>
        prev.map((sale) =>
          sale.id === selectedSale.id ? { ...sale, status: SaleStatus.Completed } : sale
        )
      )
      
      setSelectedSale({ ...selectedSale, status: SaleStatus.Completed })
      setDetailsModalOpen(false)
      commissionForm.resetFields()
      ui.success('Comissão gerada com sucesso!')
    } catch (error) {
      ui.error('Erro ao gerar comissão')
    } finally {
      setGeneratingCommission(false)
    }
  }

  const activeSale = sales.find((s) => s.id === activeId)

  const containerStyle: React.CSSProperties = {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--app-base-bg)',
    padding: '24px',
    overflow: 'hidden',
  }

  const headerStyle: React.CSSProperties = {
    marginBottom: '24px',
    paddingBottom: '16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
  }

  const titleStyle: React.CSSProperties = {
    margin: '0 0 16px 0',
    fontSize: '24px',
    fontWeight: 700,
    color: 'var(--app-base-text)',
    letterSpacing: '-0.01em',
  }

  const filtersStyle: React.CSSProperties = {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  }

  const inputStyle: React.CSSProperties = {
    width: '300px',
    background: 'var(--app-surface)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
  }

  const selectStyle: React.CSSProperties = {
    width: '180px',
    background: 'var(--app-surface)',
  }

  const buttonStyle: React.CSSProperties = {
    borderColor: 'rgba(255, 255, 255, 0.08)',
    color: 'rgba(255, 255, 255, 0.7)',
  }

  const boardStyle: React.CSSProperties = {
    flex: 1,
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    gap: '16px',
    paddingBottom: '16px',
  }

  const columnStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    minWidth: '300px',
    maxWidth: '350px',
    height: '100%',
    background: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    padding: '16px',
  }

  const columnHeaderStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
  }

  const columnHeaderLeftStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  }

  const statusDotStyle = (color: string): React.CSSProperties => ({
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: color,
    boxShadow: `0 0 12px ${color}40`,
  })

  const columnTitleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--app-base-text)',
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  }

  const countBadgeStyle: React.CSSProperties = {
    background: 'rgba(255, 255, 255, 0.08)',
    color: 'rgba(255, 255, 255, 0.7)',
    padding: '4px 10px',
    borderRadius: '16px',
    fontSize: '12px',
    fontWeight: 500,
    minWidth: '28px',
    textAlign: 'center',
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--app-base-bg)' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Vendas</h1>
        <div style={filtersStyle}>
          <Input
            placeholder="Buscar por cliente, imóvel ou corretor..."
            prefix={<MagnifyingGlass size={18} weight="regular" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={inputStyle}
          />

          <Input
            placeholder="Filtrar por cliente"
            value={customerFilter}
            onChange={(e) => setCustomerFilter(e.target.value)}
            style={{ ...inputStyle, width: '200px' }}
          />

          <Input
            placeholder="Filtrar por imóvel"
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            style={{ ...inputStyle, width: '200px' }}
          />

          <Input
            placeholder="Filtrar por corretor"
            value={brokerFilter}
            onChange={(e) => setBrokerFilter(e.target.value)}
            style={{ ...inputStyle, width: '200px' }}
          />

          <Select
            placeholder="Filtrar por status"
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as SaleStatus | null)}
            allowClear
            style={selectStyle}
          >
            {Object.entries(SALE_STATUS_LABELS).map(([value, label]) => (
              <Select.Option key={value} value={parseInt(value)}>
                {label}
              </Select.Option>
            ))}
          </Select>

          <Button
            icon={<Funnel size={18} weight="regular" />}
            onClick={() => {
              setSearchTerm('')
              setCustomerFilter('')
              setPropertyFilter('')
              setBrokerFilter('')
              setStatusFilter(null)
            }}
            style={buttonStyle}
          >
            Limpar Filtros
          </Button>
        </div>
      </div>

      <div style={boardStyle}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {STATUS_ORDER.map((status) => (
            <div key={status} style={columnStyle}>
              <div style={columnHeaderStyle}>
                <div style={columnHeaderLeftStyle}>
                  <div style={statusDotStyle(SALE_STATUS_COLORS[status])} />
                  <h3 style={columnTitleStyle}>
                    {SALE_STATUS_LABELS[status]}
                  </h3>
                </div>
                <div style={countBadgeStyle}>
                  {salesByStatus[status].length}
                </div>
              </div>

              <SalesKanbanColumnContent
                status={status}
                sales={salesByStatus[status]}
                onViewDetails={handleViewDetails}
              />
            </div>
          ))}

          <DragOverlay>
            {activeId && activeSale ? (
              <SaleCard
                sale={activeSale}
                onClick={() => {}}
                disabled={false}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <Modal
        open={detailsModalOpen}
        onCancel={() => setDetailsModalOpen(false)}
        footer={null}
        width={700}
        title="Detalhes da Venda"
      >
        {selectedSale && (
          <>
            <Descriptions column={1} bordered>
              <Descriptions.Item label="Cliente">{selectedSale.customerName ?? 'Não informado'}</Descriptions.Item>
              <Descriptions.Item label="Imóvel">{selectedSale.propertyName ?? 'Não informado'}</Descriptions.Item>
              {selectedSale.companyName && (
                <Descriptions.Item label="Construtora">{selectedSale.companyName}</Descriptions.Item>
              )}
              <Descriptions.Item label="Corretor">{selectedSale.brokerName ?? 'Não informado'}</Descriptions.Item>
              <Descriptions.Item label="Valor da Venda">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                }).format(selectedSale.saleValue)}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={SALE_STATUS_COLORS[selectedSale.status]}>
                  {SALE_STATUS_LABELS[selectedSale.status]}
                </Tag>
              </Descriptions.Item>
              {selectedSale.notes && (
                <Descriptions.Item label="Observações">{selectedSale.notes}</Descriptions.Item>
              )}
              {selectedSale.leadName && (
                <Descriptions.Item label="Lead Vinculado">{selectedSale.leadName}</Descriptions.Item>
              )}
              <Descriptions.Item label="Data de Criação">
                {dayjs(selectedSale.createdAt).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Data de Atualização">
                {selectedSale.updatedAt ? dayjs(selectedSale.updatedAt).format('DD/MM/YYYY HH:mm') : 'Não atualizado'}
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
                  Alterar Status
                </label>
                <Select
                  value={selectedSale.status}
                  onChange={handleStatusChange}
                  disabled={selectedSale.status === SaleStatus.Completed}
                  style={{ width: '100%', background: 'var(--app-surface)' }}
                >
                  {Object.entries(SALE_STATUS_LABELS).map(([value, label]) => (
                    <Select.Option key={value} value={parseInt(value)}>
                      {label}
                    </Select.Option>
                  ))}
                </Select>
              </div>

              {selectedSale.status === SaleStatus.AwaitingCommission && (
                <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(82, 196, 26, 0.1)', borderRadius: '8px', border: '1px solid rgba(82, 196, 26, 0.3)' }}>
                  <h4 style={{ margin: '0 0 12px 0', color: '#52c41a', fontSize: '14px', fontWeight: 600 }}>
                    Gerar Comissão
                  </h4>
                  <Form
                    form={commissionForm}
                    layout="vertical"
                    onFinish={handleGenerateCommission}
                    autoComplete="off"
                  >
                    <Form.Item
                      label="Valor da Comissão"
                      name="brokerCommission"
                      rules={[{ required: true, message: 'Valor da comissão é obrigatório' }]}
                    >
                      <InputNumber
                        style={{ width: '100%' }}
                        placeholder="0,00"
                        min={0}
                        precision={2}
                        prefix="R$"
                      />
                    </Form.Item>

                    <Form.Item
                      label="Percentual (%)"
                      name="commissionPercentage"
                      rules={[{ required: true, message: 'Percentual é obrigatório' }]}
                    >
                      <InputNumber
                        style={{ width: '100%' }}
                        placeholder="0"
                        min={0}
                        max={100}
                        precision={2}
                        suffix="%"
                      />
                    </Form.Item>

                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={generatingCommission}
                      block
                    >
                      Gerar Comissão
                    </Button>
                  </Form>
                </div>
              )}
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}

export default SalesKanban
