import React, { useEffect, useState, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, PointerSensor, useSensor, useSensors, useDroppable } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Input, Select, Button, Modal, Descriptions, Tag, Spin, theme, Dropdown, Tooltip, DatePicker, type MenuProps, Row, Col, Typography, Tabs } from 'antd'
import { MagnifyingGlass, Funnel, Plus, Tag as TagIcon, DotsThreeVertical, PencilSimple, Trash, ArrowLeft, ArrowRight, User, Building, Calculator, FileText, Info, ArrowClockwise } from '@phosphor-icons/react'
import { Sale } from '../../../types/sale'
import { PipelineStage } from '../../../types/pipelineStage'
import { getSales, updateSaleStatus, updateSale, deleteSale, setSaleTags } from '../../../services/saleService'
import { getCommissions, type Commission } from '../../../services/commissionService'
import { getTags, createTag, updateTag, deleteTag } from '../../../services/tagService'
import type { Tag as SaleTag } from '../../../types/tag'
import { getPipelineStagesByType, getRequiredStageTypes, createPipelineStage, updatePipelineStage, deletePipelineStage, reorderPipelineStages } from '../../../services/pipelineStageService'
import { PipelineType } from '../../../types/pipelineType'
import type { RequiredStageType } from '../../../types/requiredStageType'
import { findStageByName, isStageNamed, SALE_STAGE_ASSINADO_CAIXA, SALE_STAGE_CONCLUIDO } from '../../../utils/pipelineStageHelpers'
import { stageFunctionMenuItems } from '../../../utils/pipelineStageMenu'
import CommissionForm, { SaleContext } from '../../components/modais/CommissionForm'
import SaleCard from '../../components/SaleCard/SaleCard'
import SaleEditModal, { SaleEditValues } from '../../components/modais/SaleEditModal'
import PipelineStageFormModal from '../../components/modais/PipelineStageFormModal'
import TagManagementModal from '../../components/modais/TagManagementModal'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import KanbanToolbar from '../../components/KanbanToolbar/KanbanToolbar'
import { isNightWindow } from '../../../utils/pollingWindow'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType, isAdminEquivalent } from '../../../types/auth'
import type { EntryPeriodFilter } from '../../../types/dateFilter'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { formatCurrency } from '../../../utils/formatters'
import { formatPersonName } from '../../common/helpers'
import { getProperties } from '../../../services/propertyService'
import type { Property } from '../../../services/propertyService'
import { CommissionCalculator } from '../../../utils/commissionCalculator'
import FormSectionCard from '../../components/forms/FormSectionCard'
import ActivityTimeline from '../../components/ActivityTimeline/ActivityTimeline'
import { getSaleActivityLog } from '../../../services/activityLogService'
import type { ActivityLogEntry } from '../../../types/activityLog'
import dayjs, { type Dayjs } from 'dayjs'
import 'dayjs/locale/pt-br'

type SortOption = 'alphabeticalAsc' | 'alphabeticalDesc' | 'createdAsc' | 'createdDesc'

dayjs.locale('pt-br')

interface SalesKanbanColumnContentProps {
  stageId: string
  sales: Sale[]
  onViewDetails: (sale: Sale) => void
  onDeleteSale: (sale: Sale) => void
  canDeleteSale: boolean
  availableTags: SaleTag[]
  onQuickTagsChange: (sale: Sale, tagIds: string[]) => void
}

const SalesKanbanColumnContent: React.FC<SalesKanbanColumnContentProps> = ({ stageId, sales, onViewDetails, onDeleteSale, canDeleteSale, availableTags, onQuickTagsChange }) => {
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
            onDeleteSale={onDeleteSale}
            canDeleteSale={canDeleteSale}
            availableTags={availableTags}
            onQuickTagsChange={onQuickTagsChange}
          />
        ))}
      </SortableContext>
    </div>
  )
}

const SalesKanban: React.FC = () => {
  const ui = useUiFeedback()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isAdmin = isAdminEquivalent(user?.profileType)
  const isBroker = user?.profileType === ProfileType.BROKER
  const { isMobile } = useBreakpoint()
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [sales, setSales] = useState<Sale[]>([])
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [requiredStageTypes, setRequiredStageTypes] = useState<RequiredStageType[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [propertyFilter, setPropertyFilter] = useState<string>('')
  const [companyFilter, setCompanyFilter] = useState<string>('')
  const [brokerFilter, setBrokerFilter] = useState<string>('')
  const [staleDaysFilter, setStaleDaysFilter] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [entryPeriod, setEntryPeriod] = useState<EntryPeriodFilter | undefined>()
  const [columnSortOption, setColumnSortOption] = useState<Record<string, SortOption | undefined>>({})
  const [activeId, setActiveId] = useState<string | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [selectedCommission, setSelectedCommission] = useState<Commission | null>(null)
  const [commissionModalOpen, setCommissionModalOpen] = useState(false)
  const [commissionSaleContext, setCommissionSaleContext] = useState<SaleContext | null>(null)
  const [stageModalOpen, setStageModalOpen] = useState(false)
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null)
  const [savingStage, setSavingStage] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [savingSale, setSavingSale] = useState(false)
  const [properties, setProperties] = useState<Property[]>([])
  const [availableTags, setAvailableTags] = useState<SaleTag[]>([])
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([])
  const [activityLogLoading, setActivityLogLoading] = useState(false)
  const [activityLogLoaded, setActivityLogLoaded] = useState(false)
  const [detailsActiveTab, setDetailsActiveTab] = useState('details')
  const [tagManagementModalOpen, setTagManagementModalOpen] = useState(false)
  const [savingTag, setSavingTag] = useState(false)

  const hasActiveFilters =
    searchTerm !== '' || propertyFilter !== '' || companyFilter !== '' ||
    brokerFilter !== '' || staleDaysFilter !== null || statusFilter !== null || entryPeriod !== undefined

  useEffect(() => {
    setActivityLog([])
    setActivityLogLoaded(false)
    setDetailsActiveTab('details')
  }, [selectedSale?.id])

  // Load the linked commission whenever the details modal opens for a sale
  // that already has one — the commission is not embedded in the sale DTO.
  useEffect(() => {
    setSelectedCommission(null)
    if (!detailsModalOpen || !selectedSale?.hasCommission) return

    let cancelled = false
    getCommissions({ saleId: selectedSale.id, page: 1, pageSize: 1 })
      .then((result) => {
        if (!cancelled) setSelectedCommission(result.rows[0] ?? null)
      })
      .catch(() => {
        if (!cancelled) setSelectedCommission(null)
      })
    return () => {
      cancelled = true
    }
  }, [detailsModalOpen, selectedSale?.id, selectedSale?.hasCommission])

  const handleLoadActivityLog = async () => {
    if (!selectedSale || activityLogLoading) return
    setActivityLogLoading(true)
    try {
      const page = await getSaleActivityLog(selectedSale.id)
      setActivityLog(page.items)
      setActivityLogLoaded(true)
    } catch {
      ui.error('Não foi possível carregar o histórico de atividades da venda.')
    } finally {
      setActivityLogLoading(false)
    }
  }

  // Load the activity log when the "Históricos" tab is first opened — same
  // UX as LeadDetailsTabs, which fetches on tab activation.
  useEffect(() => {
    if (!detailsModalOpen || detailsActiveTab !== 'history' || !selectedSale || activityLogLoaded || activityLogLoading) return
    void handleLoadActivityLog()
  }, [detailsModalOpen, detailsActiveTab, selectedSale?.id, activityLogLoaded, activityLogLoading])

  // Configure sensors to prevent micro-drags from clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before drag starts
      },
    })
  )

  const POLL_INTERVAL_MS = 10000
  const [isNight, setIsNight] = useState(() => isNightWindow())
  const isDraggingRef = useRef(false)
  isDraggingRef.current = !!activeId
  const salesRef = useRef<Sale[]>(sales)
  salesRef.current = sales
  const entryPeriodRef = useRef<EntryPeriodFilter | undefined>(entryPeriod)
  entryPeriodRef.current = entryPeriod

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase()
        const matchesSearch =
          sale.leadName?.toLowerCase().includes(term) ||
          sale.customerName?.toLowerCase().includes(term) ||
          (sale.propertyName ?? 'Avulso').toLowerCase().includes(term) ||
          sale.brokerName?.toLowerCase().includes(term)
        if (!matchesSearch) return false
      }

      if (propertyFilter) {
        const salePropertyKey = sale.propertyId ?? 'avulso'
        if (salePropertyKey !== propertyFilter) return false
      }

      if (companyFilter && (sale.companyName ?? '') !== companyFilter) {
        return false
      }

      if (brokerFilter && sale.brokerId !== brokerFilter) {
        return false
      }

      if (staleDaysFilter) {
        const stageSince = sale.stageEnteredAt ?? sale.updatedAt ?? sale.createdAt
        const daysInStage = stageSince
          ? Math.floor((Date.now() - new Date(stageSince).getTime()) / 86_400_000)
          : 0
        if (staleDaysFilter === 'recent7' && daysInStage > 7) return false
        if (staleDaysFilter === 'over15' && daysInStage <= 15) return false
        if (staleDaysFilter === 'over30' && daysInStage <= 30) return false
      }

      if (statusFilter !== null && sale.pipelineStageId !== statusFilter) return false

      return true
    })
  }, [sales, searchTerm, propertyFilter, companyFilter, brokerFilter, staleDaysFilter, statusFilter])

  const brokerFilterOptions = useMemo(() => {
    const map = new Map<string, string>()
    sales.forEach((sale) => {
      if (sale.brokerId && sale.brokerName && !map.has(sale.brokerId)) {
        map.set(sale.brokerId, sale.brokerName)
      }
    })
    return [...map.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }))
  }, [sales])

  const companyFilterOptions = useMemo(() => {
    const names = new Set<string>()
    sales.forEach((sale) => {
      if (sale.companyName) names.add(sale.companyName)
    })
    return [...names]
      .sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }))
      .map((name) => ({ value: name, label: name }))
  }, [sales])

  const propertyFilterOptions = useMemo(() => {
    const options = properties
      .map((property) => ({ value: property.id, label: property.name }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }))
    return [{ value: 'avulso', label: 'Avulso' }, ...options]
  }, [properties])

  const salesByStage = useMemo(() => {
    const grouped: Record<string, Sale[]> = {}
    stages.forEach((stage) => { grouped[stage.id] = [] })

    filteredSales.forEach((sale) => {
      if (grouped[sale.pipelineStageId]) {
        grouped[sale.pipelineStageId].push(sale)
      }
    })

    Object.keys(grouped).forEach((stageId) => {
      const sortOption = columnSortOption[stageId]
      if (!sortOption) return

      grouped[stageId].sort((a, b) => {
        if (sortOption === 'alphabeticalAsc' || sortOption === 'alphabeticalDesc') {
        const nameA = a.leadName || a.customerName || ''
        const nameB = b.leadName || b.customerName || ''
          const comparison = nameA.localeCompare(nameB, 'pt-BR', { sensitivity: 'base' })
          return sortOption === 'alphabeticalAsc' ? comparison : -comparison
        }

        const comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        return sortOption === 'createdAsc' ? comparison : -comparison
      })
    })

    return grouped
  }, [filteredSales, stages, columnSortOption])

  const handleColumnSort = (stageId: string, sortOption: SortOption | undefined) => {
    setColumnSortOption((current) => ({ ...current, [stageId]: sortOption }))
  }

  const loadSales = async (period: EntryPeriodFilter | undefined = entryPeriod) => {
    setLoading(true)
    try {
      const data = await getSales(period)
      const scopedData = user?.profileType === ProfileType.BROKER && user.id
        ? data.filter((sale) => sale.brokerId === user.id)
        : data
      setSales(scopedData)
    } catch (error) {
      ui.error('Erro ao carregar vendas')
    } finally {
      setLoading(false)
    }
  }

  const handleEntryPeriodChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates?.[0] && dates[1]) {
      const period = {
        startDate: dates[0].startOf('day').toISOString(),
        endDate: dates[1].endOf('day').toISOString(),
      }
      setEntryPeriod(period)
      void loadSales(period)
      return
    }

    setEntryPeriod(undefined)
    void loadSales({})
  }

  const handleClearFilters = () => {
    setSearchTerm('')
    setPropertyFilter('')
    setCompanyFilter('')
    setBrokerFilter('')
    setStaleDaysFilter(null)
    setStatusFilter(null)
    setEntryPeriod(undefined)
    void loadSales({})
  }

  const refreshSalesSilently = async () => {
    try {
      const data = await getSales(entryPeriodRef.current)
      const scopedData = user?.profileType === ProfileType.BROKER && user.id
        ? data.filter((sale) => sale.brokerId === user.id)
        : data
      const currentIds = new Set(salesRef.current.map((s) => s.id))
      const newSales = scopedData.filter((s) => !currentIds.has(s.id))

      if (newSales.length > 0) {
        const customers = newSales.slice(0, 3).map((s) => s.leadName ?? s.customerName).join(', ')
        const suffix = newSales.length > 3 ? ` e mais ${newSales.length - 3}` : ''
        ui.info('Nova venda recebida', {
          channel: 'notification',
          description: `${customers}${suffix}`,
          duration: 4,
        })
      }

      setSales(scopedData)
    } catch (error) {
      console.error('Silent sales refresh failed', error)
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

  const loadRequiredStageTypes = async () => {
    try {
      const data = await getRequiredStageTypes()
      setRequiredStageTypes(data)
    } catch (error) {
      ui.error('Erro ao carregar funções de etapa')
    }
  }

  const loadProperties = async () => {
    try {
      setProperties(await getProperties())
    } catch {
      ui.error('Erro ao carregar empreendimentos')
    }
  }

  const loadTags = async () => {
    try {
      setAvailableTags(await getTags('Sale'))
    } catch {
      // Tags are optional; don't block the board if the catalog fails to load.
    }
  }

  const handleQuickTagsChange = async (sale: Sale, tagIds: string[]) => {
    const previousTags = sale.tags ?? []
    const tagById = new Map(availableTags.map((tag) => [tag.id, tag]))
    const optimisticTags = tagIds
      .map((id) => tagById.get(id))
      .filter((tag): tag is SaleTag => Boolean(tag))
    setSales((prev) => prev.map((item) => (item.id === sale.id ? { ...item, tags: optimisticTags } : item)))
    setSelectedSale((prev) => (prev?.id === sale.id ? { ...prev, tags: optimisticTags } : prev))
    try {
      const updated = await setSaleTags(sale.id, tagIds)
      const mergedTags = updated.tags ?? optimisticTags
      setSales((prev) => prev.map((item) => (item.id === sale.id ? { ...item, tags: mergedTags } : item)))
      setSelectedSale((prev) => (prev?.id === sale.id ? { ...prev, tags: mergedTags } : prev))
    } catch {
      setSales((prev) => prev.map((item) => (item.id === sale.id ? { ...item, tags: previousTags } : item)))
      setSelectedSale((prev) => (prev?.id === sale.id ? { ...prev, tags: previousTags } : prev))
      ui.error('Erro ao atualizar etiquetas da venda')
    }
  }

  useEffect(() => {
    const loadAll = () => {
      loadSales()
      loadStages()
      loadRequiredStageTypes()
      loadProperties()
      loadTags()
    }

    loadAll()

    const interval = setInterval(() => {
      setIsNight(isNightWindow())
      if (!isDraggingRef.current && !isNightWindow()) {
        refreshSalesSilently()
      }
    }, POLL_INTERVAL_MS)

    return () => clearInterval(interval)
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

    // Prevent dragging completed sales (Concluído stage)
    const completedStage = findStageByName(stages, SALE_STAGE_CONCLUIDO)
    if (completedStage && activeSale.pipelineStageId === completedStage.id) {
      return
    }

    const overSale = sales.find((s) => s.id === overId)
    const currentStageId = activeSale.pipelineStageId
    const targetStageId = overSale ? overSale.pipelineStageId : overId
    const targetStage = stages.find((s) => s.id === targetStageId)

    if (!targetStage) return

    // "Concluído" requires a commission. When one already exists the sale can
    // be moved manually; only sales without a commission stay blocked.
    if (completedStage && targetStageId === completedStage.id && currentStageId !== completedStage.id
        && !activeSale.hasCommission) {
      ui.warning('Não é possível mover uma venda para "Concluído" manualmente. Gere a comissão para concluir a venda.')
      return
    }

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
        sale.id === activeId ? { ...sale, pipelineStageId: targetStageId, pipelineStage: targetStage } : sale
      )
    )

    try {
      await updateSaleStatus(activeId, targetStageId)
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

  const handleDeleteSale = (sale: Sale) => {
    ui.confirm({
      title: 'Excluir esta venda?',
      content: 'Esta ação remove a venda permanentemente do banco e não pode ser desfeita. Se a venda possuir comissão vinculada, exclua a comissão primeiro.',
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteSale(sale.id)
          setSales((prev) => prev.filter((item) => item.id !== sale.id))
          if (selectedSale?.id === sale.id) {
            setDetailsModalOpen(false)
            setSelectedSale(null)
          }
          ui.success('Venda excluída')
        } catch (error: any) {
          const message = error?.response?.data?.message
          ui.error(message || 'Não foi possível excluir a venda.')
        }
      },
    })
  }

  const handleOpenCommissionModal = (sale: Sale) => {
    const ctx: SaleContext = {
      saleId: sale.id,
      customerId: sale.customerId,
      propertyId: sale.propertyId,
      brokerId: sale.brokerId,
      saleValue: sale.saleValue,
      customerName: sale.leadName ?? sale.customerName,
      propertyName: sale.propertyName,
      brokerName: sale.brokerName,
      companyName: sale.companyName,
      propertyCommissionPercent: sale.propertyCommissionPercent,
      brokerCommissionPercent: sale.brokerCommissionPercent,
      bonus: sale.bonus,
    }
    setCommissionSaleContext(ctx)
    setCommissionModalOpen(true)
  }

  const handleCommissionSaved = async () => {
    setCommissionModalOpen(false)
    setCommissionSaleContext(null)
    setDetailsModalOpen(false)

    // Move sale to "Concluído" stage after commission is generated
    if (commissionSaleContext) {
      try {
        const completedStage = findStageByName(stages, SALE_STAGE_CONCLUIDO)
        if (completedStage) {
          await updateSaleStatus(commissionSaleContext.saleId, completedStage.id)
          ui.success('Venda movida para Concluído')
        }
      } catch (error) {
        console.error('Erro ao mover venda para Concluído:', error)
        ui.error('Erro ao mover venda para Concluído')
      }
    }

    await loadSales()
  }

  const handleOpenEditSale = () => {
    if (!selectedSale) return
    setEditModalOpen(true)
  }

  const handleSaveSale = async (values: SaleEditValues) => {
    if (!selectedSale) return
    setSavingSale(true)
    try {
      const updated = await updateSale(selectedSale.id, values)
      setSales((prev) => prev.map((sale) => (sale.id === updated.id ? updated : sale)))
      setSelectedSale(updated)
      setEditModalOpen(false)
      ui.success('Venda atualizada com sucesso')
    } catch (error) {
      ui.error('Erro ao atualizar venda')
    } finally {
      setSavingSale(false)
    }
  }

  const handleOpenCreateStage = () => {
    setEditingStage(null)
    setStageModalOpen(true)
  }

  const stageActionsMenuItems: MenuProps['items'] = [
    {
      key: 'new-stage',
      label: 'Nova Etapa',
      icon: <Plus size={16} weight="bold" />,
    },
    {
      key: 'manage-tags',
      label: 'Gerenciar Tags',
      icon: <TagIcon size={16} weight="regular" />,
    },
  ]

  const handleStageActionsMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'new-stage') handleOpenCreateStage()
    if (key === 'manage-tags') setTagManagementModalOpen(true)
  }

  const handleCreateTag = async (name: string, color: string, description?: string) => {
    setSavingTag(true)
    try {
      await createTag(name, color, description, 'Sale')
      ui.success('Tag criada com sucesso')
      await loadTags()
    } catch {
      ui.error('Erro ao criar tag. Verifique se o nome já está em uso.')
    } finally {
      setSavingTag(false)
    }
  }

  const handleUpdateTag = async (id: string, name: string, color: string, description?: string) => {
    setSavingTag(true)
    try {
      await updateTag(id, name, color, description)
      ui.success('Tag atualizada com sucesso')
      await loadTags()
      await loadSales()
    } catch {
      ui.error('Erro ao atualizar tag. Verifique se o nome já está em uso.')
    } finally {
      setSavingTag(false)
    }
  }

  const handleDeleteTag = async (id: string) => {
    try {
      await deleteTag(id)
      ui.success('Tag removida com sucesso')
      await loadTags()
      await loadSales()
    } catch {
      ui.error('Erro ao remover tag')
    }
  }

  const handleRenameStage = (stage: PipelineStage) => {
    setEditingStage(stage)
    setStageModalOpen(true)
  }

  const handleStageFormSubmit = async (
    name: string,
    color: string,
    requiredStageTypeId: number | undefined,
  ) => {
    setSavingStage(true)
    try {
      if (editingStage) {
        await updatePipelineStage(editingStage.id, name, color, requiredStageTypeId)
        ui.success('Etapa atualizada com sucesso')
      } else {
        await createPipelineStage(name, color, PipelineType.Sale, requiredStageTypeId)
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
    height: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--app-base-bg)',
    padding: isMobile ? '8px 12px 12px' : '8px 24px 16px',
    overflow: 'hidden',
  }

  const headerStyle: React.CSSProperties = {
    marginBottom: '8px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const titleStyle: React.CSSProperties = {
    margin: '0 0 16px 0',
    fontSize: '24px',
    fontWeight: 700,
    color: 'var(--app-base-text)',
    letterSpacing: '-0.01em',
  }

  const inputStyle: React.CSSProperties = {
    flex: isMobile ? '1 1 100%' : '1 1 220px',
    minWidth: isMobile ? '100%' : '180px',
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
  }

  const selectStyle: React.CSSProperties = {
    flex: isMobile ? '1 1 100%' : '1 1 160px',
    minWidth: isMobile ? '100%' : '130px',
    background: token.colorBgContainer,
  }

  const overflowButtonStyle: React.CSSProperties = {
    width: isMobile ? '48px' : '32px',
    minWidth: isMobile ? '48px' : '32px',
    minHeight: isMobile ? '48px' : '32px',
    paddingInline: 0,
    color: token.colorTextSecondary,
    alignSelf: isMobile ? 'flex-end' : undefined,
  }

  const clearButtonStyle: React.CSSProperties = {
    marginLeft: isMobile ? 0 : 'auto',
    color: token.colorTextSecondary,
    minHeight: isMobile ? '44px' : undefined,
  }

  const boardStyle: React.CSSProperties = {
    flex: 1,
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    gap: '16px',
  }

  const columnStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    flex: '0 0 300px',
    width: '300px',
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
    paddingBottom: '10px',
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const columnCommandsStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    minHeight: '32px',
    marginBottom: '12px',
    paddingTop: '8px',
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const columnHeaderLeftStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  }

  const columnHeaderRightStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  }

  const statusDotStyle = (color: string): React.CSSProperties => ({
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: color,
    boxShadow: `0 0 12px ${color}40`,
  })

  const columnTitleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--app-base-text)',
    letterSpacing: '0.02em',
  }

  const countBadgeStyle: React.CSSProperties = {
    background: token.colorFillSecondary,
    color: token.colorText,
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: 500,
    minWidth: '22px',
    textAlign: 'center',
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100dvh', background: 'var(--app-base-bg)' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <KanbanToolbar
          isMobile={isMobile}
          filterLabel="Filtros de vendas"
          filters={
            <>
              <Input
                size={isMobile ? 'large' : 'small'}
                placeholder="Buscar por cliente, imóvel ou corretor..."
                prefix={<MagnifyingGlass size={18} weight="regular" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={inputStyle}
              />

              <DatePicker.RangePicker
                size={isMobile ? 'large' : 'small'}
                value={entryPeriod ? [dayjs(entryPeriod.startDate), dayjs(entryPeriod.endDate)] : null}
                onChange={handleEntryPeriodChange}
                format="DD/MM/YYYY"
                placeholder={['Data inicial', 'Data final']}
                style={{ ...inputStyle, flex: isMobile ? '1 1 100%' : '1 1 240px', minWidth: isMobile ? '100%' : '200px' }}
              />

              <Select
                size={isMobile ? 'large' : 'small'}
                placeholder="Filtrar por empreendimento"
                value={propertyFilter || undefined}
                onChange={(value) => setPropertyFilter(value ?? '')}
                allowClear
                showSearch
                optionFilterProp="label"
                style={{ ...selectStyle, flex: isMobile ? '1 1 100%' : '1 1 200px', minWidth: isMobile ? '100%' : '150px' }}
                options={propertyFilterOptions}
              />

              <Select
                size={isMobile ? 'large' : 'small'}
                placeholder="Filtrar por construtora"
                value={companyFilter || undefined}
                onChange={(value) => setCompanyFilter(value ?? '')}
                allowClear
                showSearch
                optionFilterProp="label"
                style={{ ...selectStyle, flex: isMobile ? '1 1 100%' : '1 1 180px', minWidth: isMobile ? '100%' : '140px' }}
                options={companyFilterOptions}
              />

              {isAdmin && (
                <Select
                  size={isMobile ? 'large' : 'small'}
                  placeholder="Filtrar por corretor"
                  value={brokerFilter || undefined}
                  onChange={(value) => setBrokerFilter(value ?? '')}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  style={{ ...selectStyle, flex: isMobile ? '1 1 100%' : '1 1 180px', minWidth: isMobile ? '100%' : '140px' }}
                  options={brokerFilterOptions}
                />
              )}

              <Select
                size={isMobile ? 'large' : 'small'}
                placeholder="Tempo na etapa"
                value={staleDaysFilter}
                onChange={(value) => setStaleDaysFilter(value ?? null)}
                allowClear
                style={{ ...selectStyle, flex: isMobile ? '1 1 100%' : '1 1 170px', minWidth: isMobile ? '100%' : '130px' }}
                options={[
                  { value: 'recent7', label: 'Recentes (até 7 dias)' },
                  { value: 'over15', label: 'Mais de 15 dias parado' },
                  { value: 'over30', label: 'Mais de 30 dias parado' },
                ]}
              />

              <Select
                size={isMobile ? 'large' : 'small'}
                placeholder="Filtrar por etapa"
                value={statusFilter}
                onChange={(value) => setStatusFilter(value ?? null)}
                allowClear
                showSearch
                optionFilterProp="children"
                style={selectStyle}
              >
                {[...stages]
                  .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
                  .map((stage) => (
                    <Select.Option key={stage.id} value={stage.id}>
                      {stage.name}
                    </Select.Option>
                  ))}
              </Select>

              {hasActiveFilters && (
                <Button
                  size="small"
                  type="text"
                  icon={<Funnel size={16} weight="regular" />}
                  onClick={handleClearFilters}
                  style={clearButtonStyle}
                  aria-label="Limpar filtros"
                >
                  Limpar
                </Button>
              )}
            </>
          }
          actionLabel="Ações de vendas"
          actions={
            <>
              {isNight && (
                <Tooltip title="Atualizar agora">
                  <Button
                    type="text"
                    icon={<ArrowClockwise size={20} weight="bold" />}
                    onClick={() => void refreshSalesSilently()}
                    aria-label="Atualizar vendas"
                    style={overflowButtonStyle}
                  />
                </Tooltip>
              )}
              {isAdmin && (
                <Dropdown
                  menu={{ items: stageActionsMenuItems, onClick: handleStageActionsMenuClick }}
                  trigger={['click']}
                  placement="bottomRight"
                >
                  <Tooltip title="Mais ações">
                    <Button
                      type="text"
                      icon={<DotsThreeVertical size={20} weight="bold" />}
                      aria-label="Mais ações"
                      style={overflowButtonStyle}
                    />
                  </Tooltip>
                </Dropdown>
              )}
            </>
          }
        />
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
              ...stageFunctionMenuItems(stage),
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
                label: 'Editar etapa',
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
            const sortOption = columnSortOption[stage.id]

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
                    {stage.requiredStageType?.description && (
                      <Tooltip
                        title={
                          <span style={{ whiteSpace: 'pre-line' }}>
                            {stage.requiredStageType.description}
                          </span>
                        }
                        placement="top"
                      >
                        <Button
                          type="text"
                          size="small"
                          icon={<Info size={15} />}
                          aria-label={`Descrição da função ${stage.requiredStageType.name}`}
                          style={{
                            padding: '2px',
                            color: token.colorTextSecondary,
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Tooltip>
                    )}
                    {isAdmin && (
                      <Dropdown
                        menu={{ items: menuItems, onClick: handleMenuClick }}
                        trigger={['click']}
                        placement="bottomRight"
                      >
                        <Button
                          type="text"
                          size="small"
                          icon={<DotsThreeVertical size={15} weight="bold" />}
                          style={{ padding: '2px', color: isDark ? token.colorTextSecondary : token.colorText }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Dropdown>
                    )}
                  </div>
                </div>

                <div style={columnCommandsStyle}>
                  <Select<SortOption>
                    size="small"
                    value={sortOption}
                    onChange={(value) => handleColumnSort(stage.id, value)}
                    allowClear
                    placeholder="Ordenar por"
                    aria-label="Ordenar vendas por"
                    className="kanban-sort-select"
                    style={{ flex: 1, minWidth: 0, fontSize: '11px' }}
                    styles={{ popup: { root: { fontSize: '11px' } } }}
                    options={[
                      { value: 'alphabeticalAsc', label: 'A - Z' },
                      { value: 'alphabeticalDesc', label: 'Z - A' },
                      { value: 'createdAsc', label: 'Criação crescente' },
                      { value: 'createdDesc', label: 'Criação decrescente' },
                    ]}
                  />
                </div>

                <SalesKanbanColumnContent
                  stageId={stage.id}
                  sales={salesByStage[stage.id] ?? []}
                  onViewDetails={handleViewDetails}
                  onDeleteSale={handleDeleteSale}
                  canDeleteSale={isAdmin}
                  availableTags={availableTags}
                  onQuickTagsChange={handleQuickTagsChange}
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
        footer={[
          ...(selectedSale && isStageNamed(selectedSale.pipelineStage, SALE_STAGE_ASSINADO_CAIXA) && !selectedSale.hasCommission
            ? [
                <Button
                  key="commission"
                  type="primary"
                  icon={<Calculator size={16} />}
                  onClick={() => handleOpenCommissionModal(selectedSale)}
                >
                  Gerar comissão
                </Button>,
              ]
            : []),
          <Button
            key="edit"
            icon={<PencilSimple size={16} />}
            onClick={handleOpenEditSale}
          >
            Editar
          </Button>,
          <Button key="cancel" onClick={() => setDetailsModalOpen(false)}>
            Fechar
          </Button>,
        ]}
        width={800}
        title="Detalhes da Venda"
        style={{ maxHeight: '90vh' }}
        styles={{ body: { maxHeight: 'calc(90vh - 120px)', overflowY: 'auto' } }}
      >
        {selectedSale && (
          <Tabs
            activeKey={detailsActiveTab}
            onChange={setDetailsActiveTab}
            items={[
              {
                key: 'details',
                label: 'Informações',
                children: (
          <>
            <FormSectionCard
              icon={<User size={16} />}
              title="Informações do Cliente"
              color="#FF7A18"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Nome</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                      {formatPersonName(selectedSale.leadName || selectedSale.customerName)}
                    </div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Corretor</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                      {selectedSale.brokerName || '-'}
                    </div>
                  </div>
                </Col>
              </Row>
            </FormSectionCard>

            <FormSectionCard
              icon={<Building size={16} />}
              title="Informações da Venda"
              color="#1890ff"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>VGV (Valor Geral de Venda)</Typography.Text>
                    <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px', color: '#52c41a' }}>
                      {formatCurrency(selectedSale.saleValue)}
                    </div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Imóvel</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                      {selectedSale.propertyName || 'Avulso'}
                    </div>
                  </div>
                </Col>
              </Row>
              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Empresa</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                      {selectedSale.companyName || '-'}
                    </div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Data de Criação</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                      {dayjs(selectedSale.createdAt).format('DD/MM/YYYY HH:mm')}
                    </div>
                  </div>
                </Col>
              </Row>
            </FormSectionCard>

            {!selectedCommission && !selectedSale.hasCommission && (
              <FormSectionCard
                icon={<Calculator size={16} />}
                title="Comissão"
                color="#fa8c16"
              >
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        % Comissão Imóvel
                      </Typography.Text>
                      <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                        {selectedSale.propertyCommissionPercent ?? 6}%
                      </div>
                    </div>
                  </Col>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        % Comissão Corretor
                      </Typography.Text>
                      <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                        {selectedSale.brokerCommissionPercent ?? 50}%
                      </div>
                    </div>
                  </Col>
                </Row>
                <Row gutter={16} style={{ marginTop: '16px' }}>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        Comissão de Venda
                      </Typography.Text>
                      <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px' }}>
                        {formatCurrency(
                          selectedSale.saleValue * ((selectedSale.propertyCommissionPercent ?? 6) / 100)
                        )}
                      </div>
                    </div>
                  </Col>
                  {isAdmin && (
                    <Col xs={24} md={12}>
                      <div>
                        <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                          Impostos (13%)
                        </Typography.Text>
                        <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                          {formatCurrency(
                            selectedSale.saleValue * ((selectedSale.propertyCommissionPercent ?? 6) / 100) * 0.13
                          )}
                        </div>
                      </div>
                    </Col>
                  )}
                </Row>
                <Row gutter={16} style={{ marginTop: '16px' }}>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        Comissão Corretor
                      </Typography.Text>
                      <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px', color: '#1890ff' }}>
                        {formatCurrency(
                          selectedSale.saleValue * ((selectedSale.propertyCommissionPercent ?? 6) / 100) *
                          ((selectedSale.brokerCommissionPercent ?? 50) / 100) * 0.87
                        )}
                      </div>
                    </div>
                  </Col>
                  {isAdmin && (
                    <Col xs={24} md={12}>
                      <div>
                        <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                          Comissão Imobiliária
                        </Typography.Text>
                        <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px' }}>
                          {formatCurrency(
                            selectedSale.saleValue * ((selectedSale.propertyCommissionPercent ?? 6) / 100) *
                            (1 - (selectedSale.brokerCommissionPercent ?? 50) / 100) * 0.87
                          )}
                        </div>
                      </div>
                    </Col>
                  )}
                </Row>
              </FormSectionCard>
            )}

            {selectedCommission && (
              <FormSectionCard
                icon={<Calculator size={16} />}
                title="Detalhes da Comissão"
                color="#52C41A"
              >
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        % Comissão Imóvel
                      </Typography.Text>
                      <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                        {selectedCommission.propertyCommissionPercent ?? '-'}%
                      </div>
                    </div>
                  </Col>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        % Comissão Corretor
                      </Typography.Text>
                      <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                        {selectedCommission.brokerCommissionPercent ?? '-'}%
                      </div>
                    </div>
                  </Col>
                </Row>
                {isAdmin && (
                <Row gutter={16} style={{ marginTop: '16px' }}>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        Comissão de Venda
                      </Typography.Text>
                      <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px' }}>
                        {formatCurrency(selectedCommission.saleCommission)}
                      </div>
                    </div>
                  </Col>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        Impostos (13%)
                      </Typography.Text>
                      <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                        {formatCurrency(selectedCommission.saleCommission * 0.13)}
                      </div>
                    </div>
                  </Col>
                </Row>
                )}
                <Row gutter={16} style={{ marginTop: '16px' }}>
                  <Col xs={24} md={12}>
                    <div>
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        Comissão Corretor
                      </Typography.Text>
                      <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px', color: '#1890ff' }}>
                        {formatCurrency(selectedCommission.brokerCommission)}
                      </div>
                    </div>
                  </Col>
                  {isAdmin && (
                    <Col xs={24} md={12}>
                      <div>
                        <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                          Comissão Imobiliária
                        </Typography.Text>
                        <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px' }}>
                          {formatCurrency(selectedCommission.realStateCommission)}
                        </div>
                      </div>
                    </Col>
                  )}
                </Row>
                {(selectedCommission.bonus ?? 0) > 0 && (
                  <Row gutter={16} style={{ marginTop: '16px' }}>
                    <Col xs={24}>
                      <div>
                        <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                          Bônus
                        </Typography.Text>
                        <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px', color: '#fa8c16' }}>
                          {formatCurrency(selectedCommission.bonus)}
                        </div>
                      </div>
                    </Col>
                  </Row>
                )}
                <Row style={{ marginTop: '8px' }}>
                  <Col xs={24}>
                    <Button
                      type="link"
                      size="small"
                      style={{ padding: 0 }}
                      onClick={() => navigate('/comissoes/lista')}
                    >
                      Ver comissões
                    </Button>
                  </Col>
                </Row>
              </FormSectionCard>
            )}

            {selectedSale.notes && (
              <FormSectionCard
                icon={<FileText size={16} />}
                title="Observações"
                color="#722ED1"
              >
                <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
                  {selectedSale.notes}
                </div>
              </FormSectionCard>
            )}
          </>
                ),
              },
              {
                key: 'history',
                label: 'Históricos',
                children: (
                  <ActivityTimeline
                    entries={activityLog}
                    loading={activityLogLoading}
                    loaded={activityLogLoaded}
                    onLoad={() => void handleLoadActivityLog()}
                  />
                ),
              },
            ]}
          />
        )}
      </Modal>

      <SaleEditModal
        open={editModalOpen}
        sale={selectedSale}
        properties={properties}
        submitting={savingSale}
        onCancel={() => setEditModalOpen(false)}
        onSubmit={handleSaveSale}
      />

      <CommissionForm
        open={commissionModalOpen}
        onCancel={() => {
          setCommissionModalOpen(false)
          setCommissionSaleContext(null)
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
        requiredStageTypes={requiredStageTypes}
        onCancel={() => {
          setStageModalOpen(false)
          setEditingStage(null)
        }}
        onSubmit={handleStageFormSubmit}
      />

      <TagManagementModal
        open={tagManagementModalOpen}
        tags={availableTags}
        submitting={savingTag}
        onCancel={() => setTagManagementModalOpen(false)}
        onCreate={handleCreateTag}
        onUpdate={handleUpdateTag}
        onDelete={handleDeleteTag}
      />

    </div>
  )
}

export default SalesKanban
