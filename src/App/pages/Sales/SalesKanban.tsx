import React, { useEffect, useState, useMemo } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, PointerSensor, useSensor, useSensors, useDroppable } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Input, Select, Button, Modal, Descriptions, Tag, Spin, theme, Dropdown, type MenuProps } from 'antd'
import { MagnifyingGlass, Funnel, Plus, DotsThreeVertical, PencilSimple, Trash, ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { Sale, SaleStatus, SALE_STATUS_LABELS, SALE_STATUS_COLORS } from '../../../types/sale'
import { PipelineStage } from '../../../types/pipelineStage'
import { getSales, updateSaleStatus } from '../../../services/saleService'
import { getPipelineStagesByType, createPipelineStage, updatePipelineStage, deletePipelineStage, reorderPipelineStages } from '../../../services/pipelineStageService'
import { PipelineType } from '../../../types/pipelineType'
import CommissionForm, { SaleContext } from '../../components/modais/CommissionForm'
import SaleCard from '../../components/SaleCard/SaleCard'
import PipelineStageFormModal from '../../components/modais/PipelineStageFormModal'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import { useThemeMode } from '../../../contexts/ThemeContext'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

interface SalesKanbanColumnContentProps {
  stageId: string
  sales: Sale[]
  onViewDetails: (sale: Sale) => void
  onGenerateCommission: (sale: Sale) => void
  generatingCommissionId: string | null
}

const SalesKanbanColumnContent: React.FC<SalesKanbanColumnContentProps> = ({ stageId, sales, onViewDetails, onGenerateCommission, generatingCommissionId }) => {
  const { setNodeRef } = useDroppable({ id: stageId })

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
            onGenerateCommission={onGenerateCommission}
            generatingCommissionId={generatingCommissionId}
          />
        ))}
      </SortableContext>
    </div>
  )
}

const SalesKanban: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [sales, setSales] = useState<Sale[]>([])
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [customerFilter, setCustomerFilter] = useState<string>('')
  const [propertyFilter, setPropertyFilter] = useState<string>('')
  const [brokerFilter, setBrokerFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<SaleStatus | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [commissionModalOpen, setCommissionModalOpen] = useState(false)
  const [commissionSaleContext, setCommissionSaleContext] = useState<SaleContext | null>(null)
  const [generatingCommissionCardId, setGeneratingCommissionCardId] = useState<string | null>(null)
  const [stageModalOpen, setStageModalOpen] = useState(false)
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null)
  const [savingStage, setSavingStage] = useState(false)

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

  const salesByStage = useMemo(() => {
    const grouped: Record<string, Sale[]> = {}
    stages.forEach((stage) => { grouped[stage.id] = [] })

    filteredSales.forEach((sale) => {
      if (grouped[sale.pipelineStageId]) {
        grouped[sale.pipelineStageId].push(sale)
      }
    })

    return grouped
  }, [filteredSales, stages])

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

  const loadStages = async () => {
    try {
      const data = await getPipelineStagesByType(PipelineType.Sale)
      setStages([...data].sort((a, b) => a.order - b.order))
    } catch (error) {
      ui.error('Erro ao carregar etapas do funil')
    }
  }

  useEffect(() => {
    loadSales()
    loadStages()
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
    const currentStageId = activeSale.pipelineStageId
    const targetStageId = overSale ? overSale.pipelineStageId : overId
    const targetStage = stages.find((s) => s.id === targetStageId)

    if (!targetStage) return

    const activeIndex = sales.findIndex((s) => s.id === activeId)
    const overIndex = sales.findIndex((s) => s.id === overId)

    const isSameColumnMove = currentStageId === targetStageId

    if (isSameColumnMove) {
      if (overIndex === -1 || activeIndex === -1 || activeIndex === overIndex) return
      setSales((prev) => arrayMove(prev, activeIndex, overIndex))
      return
    }

    const previousSales = [...sales]

    setSales((prev) =>
      prev.map((sale) =>
        sale.id === activeId ? { ...sale, pipelineStageId: targetStageId } : sale
      )
    )

    try {
      await updateSaleStatus(activeId, activeSale.status)
      ui.success('Venda movida com sucesso')
    } catch (error) {
      setSales(previousSales)
      ui.error('Erro ao mover venda')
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

  const handleOpenCommissionModal = (sale: Sale) => {
    const ctx: SaleContext = {
      saleId: sale.id,
      customerId: sale.customerId,
      propertyId: sale.propertyId,
      brokerId: sale.brokerId,
      saleValue: sale.saleValue,
      customerName: sale.customerName,
      propertyName: sale.propertyName,
      brokerName: sale.brokerName,
      companyName: sale.companyName,
    }
    setGeneratingCommissionCardId(sale.id)
    setCommissionSaleContext(ctx)
    setCommissionModalOpen(true)
  }

  const handleCommissionSaved = async () => {
    setCommissionModalOpen(false)
    setCommissionSaleContext(null)
    setGeneratingCommissionCardId(null)
    setDetailsModalOpen(false)
    await loadSales()
  }

  const handleOpenCreateStage = () => {
    setEditingStage(null)
    setStageModalOpen(true)
  }

  const handleRenameStage = (stage: PipelineStage) => {
    setEditingStage(stage)
    setStageModalOpen(true)
  }

  const handleStageFormSubmit = async (name: string, color: string) => {
    setSavingStage(true)
    try {
      if (editingStage) {
        await updatePipelineStage(editingStage.id, name, color)
        ui.success('Etapa atualizada com sucesso')
      } else {
        await createPipelineStage(name, color, PipelineType.Sale)
        ui.success('Etapa criada com sucesso')
      }
      setStageModalOpen(false)
      setEditingStage(null)
      await loadStages()
    } catch (error) {
      ui.error('Erro ao salvar etapa')
    } finally {
      setSavingStage(false)
    }
  }

  const handleDeleteStage = (stage: PipelineStage) => {
    ui.confirm({
      title: `Excluir a etapa "${stage.name}"?`,
      content: 'Esta ação não pode ser desfeita. Mova as vendas desta etapa antes de excluí-la.',
      okText: 'Excluir',
      cancelText: 'Cancelar',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deletePipelineStage(stage.id)
          ui.success('Etapa excluída com sucesso')
          await loadStages()
        } catch (error) {
          ui.error('Não foi possível excluir esta etapa. Mova as vendas para outra coluna primeiro.')
        }
      },
    })
  }

  const handleMoveStage = async (stage: PipelineStage, direction: -1 | 1) => {
    const index = stages.findIndex((s) => s.id === stage.id)
    const targetIndex = index + direction
    if (index === -1 || targetIndex < 0 || targetIndex >= stages.length) return

    const reordered = [...stages]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)

    setStages(reordered)
    try {
      await reorderPipelineStages(reordered.map((s) => s.id), PipelineType.Sale)
      ui.success('Etapa movida com sucesso')
    } catch (error) {
      ui.error('Erro ao reordenar etapas')
      await loadStages()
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
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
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
    border: `1px solid ${token.colorBorderSecondary}`,
  }

  const selectStyle: React.CSSProperties = {
    width: '180px',
    background: token.colorBgContainer,
  }

  const buttonStyle: React.CSSProperties = {
    borderColor: token.colorBorderSecondary,
    color: token.colorTextSecondary,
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
    background: isDark ? 'rgba(255, 255, 255, 0.02)' : token.colorFillTertiary,
    borderRadius: '12px',
    border: `1px solid ${token.colorBorderSecondary}`,
    padding: '16px',
  }

  const columnHeaderStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const columnHeaderLeftStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  }

  const columnHeaderRightStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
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
    background: token.colorFillSecondary,
    color: token.colorText,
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

          {user?.profileType === ProfileType.ADMIN && (
            <Button
              type="primary"
              icon={<Plus size={18} weight="regular" />}
              onClick={handleOpenCreateStage}
            >
              Nova Etapa
            </Button>
          )}
        </div>
      </div>

      <div style={boardStyle}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {stages.map((stage, index) => {
            const menuItems: MenuProps['items'] = [
              {
                key: 'move-left',
                label: 'Mover para a esquerda',
                icon: <ArrowLeft size={14} />,
                disabled: index === 0,
              },
              {
                key: 'move-right',
                label: 'Mover para a direita',
                icon: <ArrowRight size={14} />,
                disabled: index === stages.length - 1,
              },
              {
                key: 'rename',
                label: 'Renomear / Alterar cor',
                icon: <PencilSimple size={14} />,
              },
              {
                key: 'delete',
                label: 'Excluir etapa',
                icon: <Trash size={14} />,
                danger: true,
                disabled: stage.isMandatory,
              },
            ]

            const handleMenuClick: MenuProps['onClick'] = ({ key, domEvent }) => {
              domEvent.stopPropagation()
              if (key === 'move-left') handleMoveStage(stage, -1)
              if (key === 'move-right') handleMoveStage(stage, 1)
              if (key === 'rename') handleRenameStage(stage)
              if (key === 'delete') handleDeleteStage(stage)
            }

            return (
              <div key={stage.id} style={columnStyle}>
                <div style={columnHeaderStyle}>
                  <div style={columnHeaderLeftStyle}>
                    <div style={statusDotStyle(stage.color)} />
                    <h3 style={columnTitleStyle}>
                      {stage.name}
                    </h3>
                  </div>
                  <div style={columnHeaderRightStyle}>
                    <div style={countBadgeStyle}>
                      {salesByStage[stage.id]?.length ?? 0}
                    </div>
                    {user?.profileType === ProfileType.ADMIN && (
                      <Dropdown
                        menu={{ items: menuItems, onClick: handleMenuClick }}
                        trigger={['click']}
                        placement="bottomRight"
                      >
                        <Button
                          type="text"
                          icon={<DotsThreeVertical size={20} />}
                          style={{ padding: '4px 8px', color: isDark ? token.colorTextSecondary : token.colorText }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Dropdown>
                    )}
                  </div>
                </div>

                <SalesKanbanColumnContent
                  stageId={stage.id}
                  sales={salesByStage[stage.id] ?? []}
                  onViewDetails={handleViewDetails}
                  onGenerateCommission={handleOpenCommissionModal}
                  generatingCommissionId={generatingCommissionCardId}
                />
              </div>
            )
          })}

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
                <label style={{ color: token.colorTextSecondary, fontSize: '13px', marginBottom: '8px', display: 'block' }}>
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

            </div>
          </>
        )}
      </Modal>

      <CommissionForm
        open={commissionModalOpen}
        onCancel={() => {
          setCommissionModalOpen(false)
          setCommissionSaleContext(null)
          setGeneratingCommissionCardId(null)
        }}
        onSaved={handleCommissionSaved}
        initialValues={null}
        currentUser={null}
        onOpenCustomerModal={() => {}}
        saleContext={commissionSaleContext ?? undefined}
      />

      <PipelineStageFormModal
        open={stageModalOpen}
        stage={editingStage}
        submitting={savingStage}
        pipelineType={PipelineType.Sale}
        onCancel={() => {
          setStageModalOpen(false)
          setEditingStage(null)
        }}
        onSubmit={handleStageFormSubmit}
      />
    </div>
  )
}

export default SalesKanban
