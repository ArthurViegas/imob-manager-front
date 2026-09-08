import React, { useEffect, useState, useMemo, useRef } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { Input, Select, Button, Modal, Tag, Spin, theme, Row, Col, Typography, Dropdown, Tooltip, type MenuProps } from 'antd'
import { MagnifyingGlass, Funnel, Plus, User as UserIcon, Briefcase, CurrencyDollar, Building, House, ArrowRight, Tag as TagIcon } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { Lead, LeadSource, LeadStatus, LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS, getLeadSourceLabel, canViewLeadContact } from '../../../types/lead'
import { PipelineStage } from '../../../types/pipelineStage'
import { REQUIRED_STAGE_CODES } from '../../../constants/pipelineConstants'
import { getLeads, moveLeadToStage, convertLeadToCustomer, generateSaleFromLead, updateLead, acceptLead, rejectLead, setLeadTags, type GenerateSaleDTO } from '../../../services/leadService'
import type { RequiredStageType } from '../../../types/requiredStageType'
import { getPipelineStagesByType, getRequiredStageTypes, createPipelineStage, updatePipelineStage, deletePipelineStage, reorderPipelineStages, createRequiredStageType } from '../../../services/pipelineStageService'
import { PipelineType } from '../../../types/pipelineType'
import { getUsers } from '../../../services/userService'
import { getCompanies, Company } from '../../../services/companyService'
import { getProperties, Property } from '../../../services/propertyService'
import { getTags, createTag, updateTag, deleteTag } from '../../../services/tagService'
import type { Tag as TagModel } from '../../../types/tag'
import InputMoney from '../../components/inputs/inputMoney/InputMoney'
import { ProfileType, type User } from '../../../types/auth'
import KanbanColumn from '../../components/KanbanColumn/KanbanColumn'
import LeadCard from '../../components/LeadCard/LeadCard'
import LeadFormModal from '../../components/modais/LeadFormModal'
import LeadConversionModal from '../../components/modais/LeadConversionModal'
import PipelineStageFormModal from '../../components/modais/PipelineStageFormModal'
import RequiredStageTypeFormModal from '../../components/modais/RequiredStageTypeFormModal'
import LeadTagsModal from '../../components/modais/LeadTagsModal'
import TagManagementModal from '../../components/modais/TagManagementModal'
import FormSectionCard from '../../components/forms/FormSectionCard'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useAuth } from '../../../contexts/AuthContext'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { toTitleCase } from '../../common/helpers'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

const LeadsKanban: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { mode } = useThemeMode()
  const navigate = useNavigate()
  const { token } = theme.useToken()
  const isDark = mode === 'dark'
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [sourceFilter, setSourceFilter] = useState<LeadSource | null>(null)
  const [brokerFilter, setBrokerFilter] = useState<string | null>(null)
  const [brokers, setBrokers] = useState<User[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null)
  const [generateSaleModalOpen, setGenerateSaleModalOpen] = useState(false)
  const [generatingSale, setGeneratingSale] = useState(false)
  const [acceptingLeadId, setAcceptingLeadId] = useState<string | null>(null)
  const [rejectingLeadId, setRejectingLeadId] = useState<string | null>(null)
  const [generatingSaleCardId, setGeneratingSaleCardId] = useState<string | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loadingSaleData, setLoadingSaleData] = useState(false)
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [requiredStageTypes, setRequiredStageTypes] = useState<RequiredStageType[]>([])
  const [stageModalOpen, setStageModalOpen] = useState(false)
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null)
  const [savingStage, setSavingStage] = useState(false)
  const [requiredStageTypeModalOpen, setRequiredStageTypeModalOpen] = useState(false)
  const [savingRequiredStageType, setSavingRequiredStageType] = useState(false)
  const [pendingStageChange, setPendingStageChange] = useState<{ leadId: string; targetStageId: string } | null>(null)
  const [tags, setTags] = useState<TagModel[]>([])
  const [tagsModalOpen, setTagsModalOpen] = useState(false)
  const [leadForTags, setLeadForTags] = useState<Lead | null>(null)
  const [savingLeadTags, setSavingLeadTags] = useState(false)
  const [tagManagementModalOpen, setTagManagementModalOpen] = useState(false)
  const [savingTag, setSavingTag] = useState(false)

  // Configure sensors to prevent micro-drags from clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before drag starts
      },
    })
  )

  const POLL_INTERVAL_MS = 10000
  const isDraggingRef = useRef(false)
  isDraggingRef.current = !!activeId
  const leadsRef = useRef<Lead[]>(leads)
  leadsRef.current = leads

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (!lead.active) return false

      if (searchTerm) {
        const term = searchTerm.toLowerCase()
        const matchesSearch =
          lead.name.toLowerCase().includes(term) ||
          lead.email?.toLowerCase().includes(term) ||
          lead.phoneNumber?.includes(term)
        if (!matchesSearch) return false
      }

      if (sourceFilter !== null && lead.source !== sourceFilter) return false

      if (brokerFilter !== null && lead.assignedBrokerId !== brokerFilter) return false

      return true
    })
  }, [leads, searchTerm, sourceFilter, brokerFilter])

  const handleAcceptLead = (lead: Lead) => {
    ui.confirm({
      title: 'Confirmar aceite deste lead?',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px' }}>
          <p style={{ margin: 0 }}>Após aceitar, você se tornará responsável pelo atendimento deste cliente.</p>
          <p style={{ margin: 0 }}>Certifique-se de que está pronto para iniciar o contato imediatamente.</p>
        </div>
      ),
      okText: 'Aceitar Lead',
      cancelText: 'Cancelar',
      okButtonProps: {
        style: {
          background: 'linear-gradient(120deg, #1f8f52, #52c41a)',
          border: 'none',
        },
      },
      cancelButtonProps: {
        style: {
          borderRadius: '999px',
        },
      },
      onOk: async () => {
        setAcceptingLeadId(lead.id)
        try {
          await acceptLead(lead.id)
          ui.success('Lead aceito com sucesso.')
          await loadLeads()
        } catch (error) {
          ui.error('Você não pode aceitar este lead.')
        } finally {
          setAcceptingLeadId(null)
        }
      },
    })
  }

  const handleRejectLead = (lead: Lead) => {
    ui.confirm({
      title: 'Tem certeza que deseja recusar este lead?',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px' }}>
          <p style={{ margin: 0 }}>Ele será encaminhado automaticamente para outro corretor.</p>
        </div>
      ),
      okText: 'Recusar Lead',
      cancelText: 'Cancelar',
      okButtonProps: {
        style: {
          background: 'linear-gradient(120deg, #dc2626, #ef4444)',
          border: 'none',
        },
      },
      cancelButtonProps: {
        style: {
          borderRadius: '999px',
        },
      },
      onOk: async () => {
        setRejectingLeadId(lead.id)
        try {
          await rejectLead(lead.id)
          ui.success('Lead recusado e encaminhado para outro corretor.')
          await loadLeads()
        } catch (error) {
          ui.error('Você não pode recusar este lead.')
        } finally {
          setRejectingLeadId(null)
        }
      },
    })
  }

  const [orphanStage] = useState<PipelineStage>({
    id: '__orphan__',
    name: 'Etapas desconhecidas',
    order: -1,
    isMandatory: false,
    color: '#FF4D4F',
    pipelineType: PipelineType.Lead,
    createdAt: new Date().toISOString(),
  })

  const leadsByStage = useMemo(() => {
    const grouped: Record<string, Lead[]> = {}
    stages.forEach((stage) => { grouped[stage.id] = [] })
    grouped[orphanStage.id] = []

    const stageMap = new Map(stages.map(s => [s.id, s]))
    const debugInfo: Record<string, number> = {}

    filteredLeads.forEach((lead) => {
      if (grouped[lead.pipelineStageId]) {
        grouped[lead.pipelineStageId].push(lead)
        debugInfo[lead.pipelineStageId] = (debugInfo[lead.pipelineStageId] || 0) + 1
      } else {
        // Lead belongs to a stage that was deleted/renamed or not loaded
        grouped[orphanStage.id].push(lead)
        debugInfo['__orphan__'] = (debugInfo['__orphan__'] || 0) + 1
        console.warn(`[LeadsKanban] Lead ${lead.id} (${lead.name}) has unknown stage: ${lead.pipelineStageId}`)
      }
    })

    // Log debug info
    console.log('[LeadsKanban] Leads by stage:', debugInfo)
    console.log('[LeadsKanban] Available stages:', stages.map(s => ({ id: s.id, name: s.name })))
    console.log('[LeadsKanban] Filtered leads:', filteredLeads.map(l => ({ id: l.id, name: l.name, stageId: l.pipelineStageId, stageName: l.pipelineStageName })))

    // Apply broker prioritization for the LEAD_ENTRY stage
    const entryStage = stages.find((s) => s.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry)
    if (entryStage && user?.profileType === ProfileType.BROKER) {
      const stageLeads = grouped[entryStage.id] ?? []
      const ownLeads = stageLeads.filter(lead => lead.assignedBrokerId === user.id)
      const otherLeads = stageLeads.filter(lead => lead.assignedBrokerId !== user.id)

      ownLeads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      otherLeads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      grouped[entryStage.id] = [...ownLeads, ...otherLeads]
    }

    return grouped
  }, [filteredLeads, stages, user, orphanStage])

  const loadLeads = async () => {
    setLoading(true)
    try {
      const data = await getLeads()
      setLeads(data)
    } catch (error) {
      ui.error('Erro ao carregar leads')
    } finally {
      setLoading(false)
    }
  }

  const refreshLeadsSilently = async () => {
    try {
      const data = await getLeads()
      const currentIds = new Set(leadsRef.current.map((l) => l.id))
      const newLeads = data.filter((l) => !currentIds.has(l.id))

      if (newLeads.length > 0) {
        const names = newLeads.slice(0, 3).map((l) => l.name).join(', ')
        const suffix = newLeads.length > 3 ? ` e mais ${newLeads.length - 3}` : ''
        ui.info('Novo lead recebido', {
          channel: 'notification',
          description: `${names}${suffix}`,
          duration: 4,
        })
      }

      setLeads(data)
    } catch (error) {
      console.error('Silent lead refresh failed', error)
    }
  }

  const loadStages = async () => {
    try {
      const data = await getPipelineStagesByType(PipelineType.Lead)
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

  const loadBrokers = async () => {
    try {
      const users = await getUsers()
      users.sort((a, b) => a.name.localeCompare(b.name))
      setBrokers(users)
    } catch (error) {
      console.error('Error loading brokers:', error)
    }
  }

  const loadSaleData = async () => {
    setLoadingSaleData(true)
    try {
      const [comps, props] = await Promise.all([
        getCompanies(),
        getProperties()
      ])
      setCompanies(comps)
      setProperties(props)
    } catch (error) {
      console.error('Error loading sale data:', error)
    } finally {
      setLoadingSaleData(false)
    }
  }


  const loadTags = async () => {
    try {
      const data = await getTags()
      setTags(data)
    } catch (error) {
      console.error('Error loading tags:', error)
    }
  }

  useEffect(() => {
    const loadAll = () => {
      loadLeads()
      loadStages()
      loadRequiredStageTypes()
      loadBrokers()
      loadSaleData()
      loadTags()
    }

    loadAll()

    const interval = setInterval(() => {
      if (!isDraggingRef.current) {
        refreshLeadsSilently()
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

    const activeLead = leads.find((l) => l.id === activeId)
    if (!activeLead) return

    // Prevent dragging leads that already have a sale generated
    if (activeLead.saleId != null) {
      return
    }

    // Prevent dragging assigned leads that haven't been accepted yet
    if (
      activeLead.assignedBrokerId &&
      activeLead.status === LeadStatus.AwaitingAcceptance &&
      !activeLead.acceptedAt
    ) {
      ui.error('Este lead precisa ser aceito antes de ser movido para outra etapa')
      return
    }

    const overLead = leads.find((l) => l.id === overId)
    const currentStageId = activeLead.pipelineStageId
    const targetStageId = overLead ? overLead.pipelineStageId : overId
    const targetStage = stages.find((s) => s.id === targetStageId)

    if (!targetStage) return

    // Special handling for LEAD_REQUIRES_UPDATE stage - open modal first
    if (targetStage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadRequiresUpdate) {
      setPendingStageChange({ leadId: activeId, targetStageId: targetStage.id })
      setEditingLead(activeLead)
      setEditModalOpen(true)
      return
    }

    if (currentStageId === targetStageId) {
      // Same-column reordering: purely local, no API call
      const activeIndex = leads.findIndex((l) => l.id === activeId)
      const overIndex = leads.findIndex((l) => l.id === overId)
      if (overIndex === -1 || activeIndex === -1 || activeIndex === overIndex) return
      setLeads((prev) => arrayMove(prev, activeIndex, overIndex))
      return
    }

    const previousLeads = [...leads]

    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === activeId
          ? { 
              ...lead, 
              pipelineStageId: targetStage.id,
              pipelineStage: targetStage
            }
          : lead
      )
    )

    try {
      await moveLeadToStage(activeId, targetStage.id)
      ui.success('Lead movido com sucesso')
    } catch (error) {
      setLeads(previousLeads)
      ui.error('Erro ao mover o lead')
    }
  }

  const handleConvert = async (lead: Lead) => {
    setConvertingLeadId(lead.id)
    try {
      await convertLeadToCustomer(lead.id)
      ui.success('Lead convertido para cliente com sucesso!')
      await loadLeads()
    } catch (error) {
      ui.error('Erro ao converter lead')
    } finally {
      setConvertingLeadId(null)
    }
  }

  const handleGenerateSale = (lead: Lead) => {
    setSelectedLead(lead)
    setGenerateSaleModalOpen(true)
  }

  const handleGenerateSaleSubmit = async (leadId: string, payload: GenerateSaleDTO) => {
    setGeneratingSale(true)
    setGeneratingSaleCardId(leadId)
    try {
      await generateSaleFromLead(leadId, payload)
      ui.success('Venda gerada com sucesso!')
      setGenerateSaleModalOpen(false)
      await loadLeads()
    } catch (error) {
      ui.error('Erro ao gerar venda')
    } finally {
      setGeneratingSale(false)
      setGeneratingSaleCardId(null)
    }
  }

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead)
    setDetailsModalOpen(true)
  }

  const handleEdit = (lead: Lead) => {
    if (!canViewLeadContact(lead, user)) {
      ui.warning('Dados de contato restritos até o aceite do lead.')
      return
    }
    setEditingLead(lead)
    setEditModalOpen(true)
  }

  const handleEditTags = (lead: Lead) => {
    setLeadForTags(lead)
    setTagsModalOpen(true)
  }

  const handleSubmitLeadTags = async (tagIds: string[]) => {
    if (!leadForTags) return
    setSavingLeadTags(true)
    try {
      await setLeadTags(leadForTags.id, tagIds)
      ui.success('Tags atualizadas com sucesso')
      setTagsModalOpen(false)
      setLeadForTags(null)
      await loadLeads()
    } catch (error) {
      ui.error('Erro ao atualizar as tags do lead')
    } finally {
      setSavingLeadTags(false)
    }
  }

  const handleCreateTag = async (name: string, color: string, description?: string) => {
    setSavingTag(true)
    try {
      await createTag(name, color, description)
      ui.success('Tag criada com sucesso')
      await loadTags()
    } catch (error) {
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
      await loadLeads()
    } catch (error) {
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
      await loadLeads()
    } catch (error) {
      ui.error('Erro ao remover tag')
    }
  }

  const canConvert = (lead: Lead) => {
    return !lead.customerId && lead.status !== LeadStatus.InSalesProcess
  }

  const resolveBrokerName = (lead: Lead | undefined): string | undefined => {
    if (!lead?.assignedBrokerId) return undefined
    if (lead.assignedBrokerName) return lead.assignedBrokerName
    const broker = brokers.find(b => b.id === lead.assignedBrokerId)
    return broker?.name
  }

  const activeLead = leads.find((l) => l.id === activeId)

  const handleOpenCreateStage = () => {
    setEditingStage(null)
    setStageModalOpen(true)
  }

  const handleOpenCreateRequiredStageType = () => {
    setRequiredStageTypeModalOpen(true)
  }

  const handleRequiredStageTypeFormSubmit = async (
    code: string,
    name: string,
    description: string | undefined,
    scopedPipelineType: PipelineType | undefined,
  ) => {
    setSavingRequiredStageType(true)
    try {
      await createRequiredStageType(code, name, description, scopedPipelineType)
      ui.success('Função criada com sucesso')
      setRequiredStageTypeModalOpen(false)
      await loadRequiredStageTypes()
    } catch (error) {
      ui.error('Erro ao criar função. Verifique se o código já está em uso.')
    } finally {
      setSavingRequiredStageType(false)
    }
  }

  const addStageMenuItems: MenuProps['items'] = [
    {
      key: 'new-stage',
      label: 'Nova Etapa',
      icon: <Plus size={14} weight="bold" />,
    },
    {
      key: 'new-function',
      label: 'Nova Função',
      icon: <TagIcon size={14} weight="bold" />,
    },
  ]

  const handleAddStageMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'new-stage') handleOpenCreateStage()
    if (key === 'new-function') handleOpenCreateRequiredStageType()
  }

  const handleRenameStage = (stage: PipelineStage) => {
    setEditingStage(stage)
    setStageModalOpen(true)
  }

  const handleStageFormSubmit = async (name: string, color: string, requiredStageTypeId: number | undefined) => {
    setSavingStage(true)
    try {
      if (editingStage) {
        await updatePipelineStage(editingStage.id, name, color, requiredStageTypeId)
        ui.success('Etapa atualizada com sucesso')
      } else {
        await createPipelineStage(name, color, PipelineType.Lead, requiredStageTypeId)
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
      content: 'Esta ação não pode ser desfeita. Mova os leads desta etapa antes de excluí-la.',
      okText: 'Excluir',
      cancelText: 'Cancelar',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deletePipelineStage(stage.id)
          ui.success('Etapa excluída com sucesso')
          await loadStages()
        } catch (error) {
          ui.error('Não foi possível excluir esta etapa. Mova os leads para outra coluna primeiro.')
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
      await reorderPipelineStages(reordered.map((s) => s.id), PipelineType.Lead)
      ui.success('Etapa movida com sucesso')
    } catch (error) {
      ui.error('Erro ao reordenar etapas')
      await loadStages()
    }
  }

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
    background: 'var(--app-surface)',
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

  const modalContentStyle: React.CSSProperties = {
    padding: '24px',
    color: 'var(--app-base-text)',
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
        <h1 style={titleStyle}>Funil de Leads</h1>
        <div style={filtersStyle}>
          <Input
            placeholder="Buscar por nome, e-mail ou telefone..."
            prefix={<MagnifyingGlass size={18} weight="regular" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={inputStyle}
          />

          <Select
            placeholder="Filtrar por origem"
            value={sourceFilter}
            onChange={(value) => setSourceFilter(value as LeadSource | null)}
            allowClear
            style={selectStyle}
          >
            {Object.entries(LEAD_SOURCE_LABELS).map(([value, label]) => (
              <Select.Option key={value} value={parseInt(value)}>
                {label}
              </Select.Option>
            ))}
          </Select>

          {user?.profileType === ProfileType.ADMIN && (
          <Select
            placeholder="Filtrar por Corretor"
            value={brokerFilter}
            onChange={(value) => setBrokerFilter(value as string | null)}
            allowClear
            style={selectStyle}
          >
            {brokers.map((broker) => (
              <Select.Option key={broker.id} value={broker.id}>
                {broker.name}
              </Select.Option>
            ))}
          </Select>
          )}

          <Button
            icon={<Funnel size={18} weight="regular" />}
            onClick={() => {
              setSearchTerm('')
              setSourceFilter(null)
              setBrokerFilter(null)
            }}
            style={buttonStyle}
          >
            Limpar Filtros
          </Button>

          {user?.profileType === ProfileType.ADMIN && (
            <Tooltip title="Gerenciar Tags">
              <Button
                icon={<TagIcon size={18} weight="regular" />}
                onClick={() => setTagManagementModalOpen(true)}
                style={buttonStyle}
                aria-label="Gerenciar tags"
              />
            </Tooltip>
          )}

          {user?.profileType === ProfileType.ADMIN && (
            <Dropdown menu={{ items: addStageMenuItems, onClick: handleAddStageMenuClick }} trigger={['click']} placement="bottomRight">
              <Tooltip title="Adicionar">
                <Button
                  type="primary"
                  icon={<Plus size={18} weight="bold" />}
                  aria-label="Adicionar etapa ou função"
                />
              </Tooltip>
            </Dropdown>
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
          {stages.map((stage, index) => (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              leads={leadsByStage[stage.id] ?? []}
              onEdit={handleEdit}
              onConvert={handleConvert}
              onViewDetails={handleViewDetails}
              canConvert={canConvert}
              onClick={handleViewDetails}
              onGenerateSale={handleGenerateSale}
              generatingSaleId={generatingSaleCardId}
              resolveBrokerName={resolveBrokerName}
              onAcceptLead={handleAcceptLead}
              currentUserId={user?.id}
              acceptingLeadId={acceptingLeadId}
              onRejectLead={handleRejectLead}
              rejectingLeadId={rejectingLeadId}
              onRenameStage={user?.profileType === ProfileType.ADMIN ? handleRenameStage : undefined}
              onDeleteStage={user?.profileType === ProfileType.ADMIN ? handleDeleteStage : undefined}
              onMoveStageLeft={user?.profileType === ProfileType.ADMIN ? (s) => handleMoveStage(s, -1) : undefined}
              onMoveStageRight={user?.profileType === ProfileType.ADMIN ? (s) => handleMoveStage(s, 1) : undefined}
              canMoveLeft={index > 0}
              canMoveRight={index < stages.length - 1}
              canManageStages={user?.profileType === ProfileType.ADMIN}
              onEditTags={handleEditTags}
            />
          ))}

          {leadsByStage[orphanStage.id]?.length > 0 && (
            <KanbanColumn
              key={orphanStage.id}
              stage={orphanStage}
              leads={leadsByStage[orphanStage.id]}
              onEdit={handleEdit}
              onConvert={handleConvert}
              onViewDetails={handleViewDetails}
              canConvert={canConvert}
              onClick={handleViewDetails}
              onGenerateSale={handleGenerateSale}
              generatingSaleId={generatingSaleCardId}
              resolveBrokerName={resolveBrokerName}
              currentUserId={user?.id}
              canManageStages={false}
              onEditTags={handleEditTags}
            />
          )}

          <DragOverlay>
            {activeId && activeLead ? (
              <LeadCard
                lead={activeLead}
                onEdit={handleEdit}
                onConvert={handleConvert}
                onViewDetails={handleViewDetails}
                canConvert={canConvert(activeLead)}
                onGenerateSale={handleGenerateSale}
                generatingSaleId={generatingSaleCardId}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <Modal
        open={detailsModalOpen}
        onCancel={() => setDetailsModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setDetailsModalOpen(false)}>
            Fechar
          </Button>,
          <Button key="tags" onClick={() => handleEditTags(selectedLead!)}>
            Editar Tags
          </Button>,
          ...(selectedLead && canViewLeadContact(selectedLead, user)
            ? [
                <Button key="edit" type="primary" onClick={() => handleEdit(selectedLead!)}>
                  Editar
                </Button>,
              ]
            : []),
        ]}
        width={800}
        title="Detalhes do Lead"
        style={{ maxHeight: '90vh' }}
        styles={{
          content: {
            background: isDark ? '#0D1126' : '#f9fafc',
            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
            boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
            borderRadius: 20,
          },
          body: { maxHeight: 'calc(90vh - 120px)', overflowY: 'auto' },
        }}
      >
        {selectedLead && (
          <>
            {selectedLead.contactInfoRestricted && (
              <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 10, background: 'rgba(250, 173, 20, 0.12)', border: '1px solid rgba(250, 173, 20, 0.35)', fontSize: 13, color: token.colorText }}>
                Dados de contato e informações pessoais ficam visíveis após o aceite do lead.
              </div>
            )}
            <FormSectionCard
              icon={<TagIcon size={16} />}
              title="Tags"
              color="#13C2C2"
            >
              {selectedLead.tags && selectedLead.tags.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {selectedLead.tags.map((tag) => (
                    <Tag key={tag.id} color={tag.color} title={tag.description}>
                      {tag.name}
                    </Tag>
                  ))}
                </div>
              ) : (
                <Typography.Text type="secondary" style={{ fontSize: '13px' }}>
                  Nenhuma tag atribuída a este lead.
                </Typography.Text>
              )}
            </FormSectionCard>

            <FormSectionCard
              icon={<UserIcon size={16} />}
              title="Informações Pessoais"
              color="#FF7A18"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Nome</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.name}</div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Telefone</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.phoneNumber || '-'}</div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>E-mail</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.email || '-'}</div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Origem</Typography.Text>
                    <div style={{ marginTop: '4px' }}>
                      <Tag color="orange">{getLeadSourceLabel(selectedLead)}</Tag>
                    </div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Gênero</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{toTitleCase(selectedLead.gender) || '-'}</div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Faixa Etária</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.ageRange || '-'}</div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Cidade</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{toTitleCase(selectedLead.city) || '-'}</div>
                  </div>
                </Col>
              </Row>
            </FormSectionCard>

            <FormSectionCard
              icon={<CurrencyDollar size={16} />}
              title="Informações Financeiras"
              color="#52C41A"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Renda</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.incomeRange || '-'}</div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Tipo de Emprego</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.employmentType || '-'}</div>
                  </div>
                </Col>
              </Row>
            </FormSectionCard>

            <FormSectionCard
              icon={<Briefcase size={16} />}
              title="Origem e Análise"
              color="#722ED1"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Origem do Lead</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{toTitleCase(selectedLead.leadOrigin) || '-'}</div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Prioridade</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{toTitleCase(selectedLead.priority) || '-'}</div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Status</Typography.Text>
                    <div style={{ marginTop: '4px' }}>
                      <Tag color="blue">{LEAD_STATUS_LABELS[selectedLead.status]}</Tag>
                    </div>
                  </div>
                </Col>
              </Row>
            </FormSectionCard>

            <FormSectionCard
              icon={<Building size={16} />}
              title="Informações do Empreendimento"
              color="#FA8C16"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Construtora</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.builderName || '-'}</div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Empreendimento</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.projectName || '-'}</div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>VGV</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.vgv ? `R$ ${selectedLead.vgv}` : '-'}</div>
                  </div>
                </Col>
              </Row>
            </FormSectionCard>

            <FormSectionCard
              icon={<House size={16} />}
              title="Informações Adicionais"
              color="#1890FF"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Corretor Responsável</Typography.Text>
                    <div style={{ marginTop: '4px' }}>
                      {selectedLead.assignedBrokerId ? (
                        <Tag color="blue">{resolveBrokerName(selectedLead ?? undefined) ?? 'Corretor atribuído'}</Tag>
                      ) : (
                        <Tag color="default">Sem corretor atribuído</Tag>
                      )}
                    </div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>CCA</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>{selectedLead.cca || '-'}</div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Cliente</Typography.Text>
                    <div style={{ marginTop: '4px' }}>
                      {selectedLead.customerId ? (
                        <Tag color="green">{selectedLead.customerName || 'Cliente'}</Tag>
                      ) : (
                        <Tag color="default">Não</Tag>
                      )}
                    </div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col span={24}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Notas</Typography.Text>
                    <div style={{ fontSize: '14px', marginTop: '4px', whiteSpace: 'pre-wrap' }}>
                      {selectedLead.notes && typeof selectedLead.notes === 'string' ? selectedLead.notes : '-'}
                    </div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Data que Recebeu o Lead</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                      {selectedLead.leadReceivedDate ? dayjs(selectedLead.leadReceivedDate).format('DD/MM/YYYY') : '-'}
                    </div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Venda Gerada</Typography.Text>
                    <div style={{ marginTop: '4px' }}>
                      {selectedLead.saleId ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Tag color="green" icon={<span>🏠</span>}>
                              Venda Criada
                            </Tag>
                            <span style={{ fontSize: '12px', color: token.colorTextSecondary }}>
                              #{selectedLead.saleId.slice(0, 8)}
                            </span>
                          </div>
                          <Button
                            type="link"
                            size="small"
                            icon={<ArrowRight size={14} />}
                            onClick={() => navigate('/vendas/kanban')}
                            style={{ padding: 0, height: 'auto', color: '#52c41a' }}
                          >
                            Abrir no Pipeline de Vendas
                          </Button>
                        </div>
                      ) : (
                        <Tag color="default">Não</Tag>
                      )}
                    </div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: '16px' }}>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Criado em</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                      {dayjs(selectedLead.createdAt).format('DD/MM/YYYY HH:mm')}
                    </div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>Atualizado em</Typography.Text>
                    <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px' }}>
                      {selectedLead.updatedAt ? dayjs(selectedLead.updatedAt).format('DD/MM/YYYY HH:mm') : '-'}
                    </div>
                  </div>
                </Col>
              </Row>
            </FormSectionCard>
          </>
        )}
      </Modal>

      <LeadFormModal
        open={editModalOpen}
        onCancel={() => {
          setEditModalOpen(false)
          setPendingStageChange(null)
          setEditingLead(null)
        }}
        onSaved={async (updatedLead) => {
          // Handle pending stage change to "Em Análise"
          if (pendingStageChange) {
            const previousLeads = [...leads]
            const targetStage = stages.find((s) => s.id === pendingStageChange.targetStageId)
            try {
              setLeads((prev) =>
                prev.map((lead) =>
                  lead.id === pendingStageChange.leadId
                    ? { 
                        ...lead, 
                        pipelineStageId: pendingStageChange.targetStageId,
                        pipelineStage: targetStage ?? lead.pipelineStage
                      }
                    : lead
                )
              )
              await moveLeadToStage(pendingStageChange.leadId, pendingStageChange.targetStageId)
              ui.success('Lead movido para Em Análise com sucesso')
            } catch (error) {
              setLeads(previousLeads)
              ui.error('Erro ao mover o lead para Em Análise')
            } finally {
              setPendingStageChange(null)
            }
          }
          await loadLeads()
          setDetailsModalOpen(false)
          setEditingLead(null)
        }}
        initialValues={editingLead || undefined}
      />

      <LeadConversionModal
        open={generateSaleModalOpen}
        lead={selectedLead}
        companies={companies}
        properties={properties}
        loadingSaleData={loadingSaleData}
        submitting={generatingSale}
        onCancel={() => setGenerateSaleModalOpen(false)}
        onSubmit={handleGenerateSaleSubmit}
      />

      <PipelineStageFormModal
        open={stageModalOpen}
        stage={editingStage}
        submitting={savingStage}
        pipelineType={PipelineType.Lead}
        requiredStageTypes={requiredStageTypes}
        onCancel={() => {
          setStageModalOpen(false)
          setEditingStage(null)
        }}
        onSubmit={handleStageFormSubmit}
      />

      <RequiredStageTypeFormModal
        open={requiredStageTypeModalOpen}
        submitting={savingRequiredStageType}
        pipelineType={PipelineType.Lead}
        onCancel={() => setRequiredStageTypeModalOpen(false)}
        onSubmit={handleRequiredStageTypeFormSubmit}
      />

      <LeadTagsModal
        open={tagsModalOpen}
        lead={leadForTags}
        tags={tags}
        submitting={savingLeadTags}
        canManageTags={user?.profileType === ProfileType.ADMIN}
        onCancel={() => {
          setTagsModalOpen(false)
          setLeadForTags(null)
        }}
        onSubmit={handleSubmitLeadTags}
        onManageTags={() => {
          setTagsModalOpen(false)
          setTagManagementModalOpen(true)
        }}
      />

      <TagManagementModal
        open={tagManagementModalOpen}
        tags={tags}
        submitting={savingTag}
        onCancel={() => setTagManagementModalOpen(false)}
        onCreate={handleCreateTag}
        onUpdate={handleUpdateTag}
        onDelete={handleDeleteTag}
      />
    </div>
  )
}

export default LeadsKanban
