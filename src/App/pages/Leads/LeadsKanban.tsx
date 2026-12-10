import React, { useCallback, useEffect, useState, useMemo, useRef, useDeferredValue } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs, { type Dayjs } from 'dayjs'
import { DndContext, DragEndEvent, DragMoveEvent, DragOverlay, DragStartEvent, closestCorners, MeasuringStrategy, PointerSensor, useDndContext, useSensor, useSensors } from '@dnd-kit/core'
import { Input, Select, Button, Modal, Spin, theme, Segmented, DatePicker, Dropdown, Tooltip, type MenuProps } from 'antd'
import { MagnifyingGlass, Funnel, Plus, Tag as TagIcon, DotsThreeVertical, ArrowClockwise } from '@phosphor-icons/react'
import { Lead, LeadStatus, canViewLeadContact, type LeadResponseStatus } from '../../../types/lead'
import { PipelineStage } from '../../../types/pipelineStage'
import { REQUIRED_STAGE_CODES } from '../../../constants/pipelineConstants'
import { LEAD_ORIGIN_OPTIONS } from '../../../constants/leadConstants'
import { getLeads, getExpiredLeads, getLockedLeads, moveLeadToStage, generateSaleFromLead, updateLead, updateLeadBusinessStatus, updateLeadResponseStatus, acceptLead, rejectLead, setLeadTags, discardLead, deleteLead, type GenerateSaleDTO, type UpdateLeadResponseStatusPayload, type MoveLeadToStageVisitPayload, type MoveLeadToStageClosingPayload, type MoveLeadToStageQualificationPayload, type LeadDiscardReason, type ExpiredLeadCard as ExpiredLeadCardData, type LockedLeadCard as LockedLeadCardData } from '../../../services/leadService'
import type { RequiredStageType } from '../../../types/requiredStageType'
import { getPipelineStagesByType, getRequiredStageTypes, createPipelineStage, updatePipelineStage, deletePipelineStage, reorderPipelineStages } from '../../../services/pipelineStageService'
import { PipelineType } from '../../../types/pipelineType'
import { getUsers } from '../../../services/userService'
import { getCompanies, Company } from '../../../services/companyService'
import { getProperties, Property } from '../../../services/propertyService'
import { getTags, createTag, updateTag, deleteTag } from '../../../services/tagService'
import { getLeadBusinessStatuses } from '../../../services/leadBusinessStatusService'
import type { Tag as TagModel } from '../../../types/tag'
import type { LeadBusinessStatus } from '../../../types/leadBusinessStatus'
import { ProfileType, type User } from '../../../types/auth'
import type { EntryPeriodFilter, LeadDateFilterType } from '../../../types/dateFilter'
import { getDateRangePresets, isDatePresetKey, matchDatePreset, resolveDatePreset, type DatePresetKey } from '../../../utils/datePresets'
import KanbanColumn, { type ResponseFilter } from '../../components/KanbanColumn/KanbanColumn'
import LeadCard from '../../components/LeadCard/LeadCard'
import LeadFormModal from '../../components/modais/LeadFormModal'
import LeadVisitModal, { type LeadVisitModalMode } from '../../components/modais/LeadVisitModal'
import LeadQualificationModal from '../../components/modais/LeadQualificationModal'
import LeadNoResponseModal from '../../components/modais/LeadNoResponseModal'
import LeadAbandonModal from '../../components/modais/LeadAbandonModal'
import LeadConversionModal from '../../components/modais/LeadConversionModal'
import PipelineStageFormModal from '../../components/modais/PipelineStageFormModal'
import LeadTagsModal from '../../components/modais/LeadTagsModal'
import TagManagementModal from '../../components/modais/TagManagementModal'
import LeadDetailsTabs from '../../components/LeadDetailsTabs/LeadDetailsTabs'
import LeadAcceptedSummary from '../../components/LeadAcceptedSummary/LeadAcceptedSummary'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useAuth } from '../../../contexts/AuthContext'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import { downloadLeadsReport } from '../../../services/reportExportService'
import KanbanToolbar from '../../components/KanbanToolbar/KanbanToolbar'
import { isNightWindow } from '../../../utils/pollingWindow'

// Bumped: sourceFilter (LeadSource enum) was replaced by originFilter (Origem
// do Lead catalog, string), so old persisted values must not be restored as-is.
const LEAD_KANBAN_FILTERS_VERSION = 2

// Full page reload interval. Keeps relative date shortcuts ("Hoje", "Últimos
// 7 dias"...) and the app bundle fresh when the board stays open for long.
const PAGE_RELOAD_INTERVAL_MS = 2 * 60 * 60 * 1000
const PAGE_RELOAD_CHECK_MS = 60 * 1000

const DATE_TYPE_OPTIONS: { value: LeadDateFilterType; label: string }[] = [
  { value: 'Created', label: 'Criação' },
  { value: 'Moved', label: 'Movimentação' },
]

const toEntryPeriod = ([start, end]: [Dayjs, Dayjs]): EntryPeriodFilter => ({
  startDate: start.startOf('day').toISOString(),
  endDate: end.endOf('day').toISOString(),
})

// Avoid reloading while the user is in the middle of something (open modal
// or drawer with possibly unsaved edits).
const hasOpenOverlay = (): boolean =>
  Array.from(document.querySelectorAll<HTMLElement>('.ant-modal-wrap, .ant-drawer-open'))
    .some((element) => window.getComputedStyle(element).display !== 'none')

type PersistedLeadKanbanFilters = {
  version: number
  searchTerm: string
  originFilter: string | null
  brokerFilter: string | null
  entryPeriod?: EntryPeriodFilter
  // Shortcut that produced entryPeriod ("Hoje", "Este mês"...). When present
  // the period is recomputed on restore instead of reusing stale dates.
  entryPeriodPreset?: DatePresetKey
  dateType?: LeadDateFilterType
  responseFilters: Record<string, ResponseFilter>
  visitFilter: 'all' | 'scheduled' | 'done'
  closingFilter: 'all' | 'scheduled' | 'done'
  qualificationFilter: 'all' | 'qualified' | 'notQualified'
}

const getLeadKanbanFiltersKey = (organizationId: string, userId: string) =>
  `imob-manager:leads-kanban-filters:${organizationId}:${userId}`

// Shared empty list so `leads={leadsByStage[id] ?? EMPTY_LEADS}` keeps a stable
// reference and memoized columns don't re-render over a fresh [] literal.
const EMPTY_LEADS: Lead[] = []

const yieldToMainThread = () => new Promise<void>((resolve) => {
  setTimeout(resolve, 0)
})

// Reuses previous lead object references when the fetched payload is
// identical, so memoized cards/columns skip re-rendering on poll refreshes.
// When nothing changed, returns the same array reference and React bails out.
// The per-lead payload comparison is chunked (~60 leads per task) so the
// merge never blocks input handling with a single long task.
const mergeLeadsPreservingRefs = async (previous: Lead[], next: Lead[]): Promise<Lead[]> => {
  const previousById = new Map(previous.map((lead) => [lead.id, lead]))
  let changed = next.length !== previous.length
  const merged = new Array<Lead>(next.length)
  for (let index = 0; index < next.length; index += 1) {
    if (index > 0 && index % 60 === 0) await yieldToMainThread()
    const lead = next[index]
    const existing = previousById.get(lead.id)
    if (existing && JSON.stringify(existing) === JSON.stringify(lead)) {
      merged[index] = existing
    } else {
      changed = true
      merged[index] = lead
    }
  }
  return changed ? merged : previous
}

interface ActiveLeadOverlayProps {
  leads: Lead[]
  onEdit: (lead: Lead) => void
  onGenerateSale: (lead: Lead) => void
  generatingSaleId: string | null
}

const ActiveLeadOverlay: React.FC<ActiveLeadOverlayProps> = ({
  leads,
  onEdit,
  onGenerateSale,
  generatingSaleId,
}) => {
  const { active } = useDndContext()
  const activeLead = active ? leads.find((lead) => lead.id === active.id) : undefined

  return (
    <DragOverlay>
      {activeLead ? (
        <LeadCard
          lead={activeLead}
          onEdit={onEdit}
          onGenerateSale={onGenerateSale}
          generatingSaleId={generatingSaleId}
          dndEnabled={false}
        />
      ) : null}
    </DragOverlay>
  )
}

const LeadsKanban: React.FC = () => {
  const ui = useUiFeedback()
  const location = useLocation()
  const navigate = useNavigate()
  const { user, tenant } = useAuth()
  const { mode } = useThemeMode()
  const { isMobile } = useBreakpoint()
  const { token } = theme.useToken()
  const isDark = mode === 'dark'
  const isAdminEquivalent =
    user?.profileType === ProfileType.ADMIN || user?.profileType === ProfileType.REGIONAL_MASTER
  const isRegionalMaster = user?.profileType === ProfileType.REGIONAL_MASTER
  const [leads, setLeads] = useState<Lead[]>([])
  const [expiredLeads, setExpiredLeads] = useState<ExpiredLeadCardData[]>([])
  const [expiredPage, setExpiredPage] = useState(1)
  const [expiredTotal, setExpiredTotal] = useState(0)
  const [expiredLoading, setExpiredLoading] = useState(false)
  const [lockedLeads, setLockedLeads] = useState<LockedLeadCardData[]>([])
  const [lockedPage, setLockedPage] = useState(1)
  const [lockedTotal, setLockedTotal] = useState(0)
  const [lockedLoading, setLockedLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [originFilter, setOriginFilter] = useState<string | null>(null)
  const [brokerFilter, setBrokerFilter] = useState<string | null>(null)
  // Keep the Select responsive while the board applies a potentially large
  // filter change (clearing the broker can add every lead back to the board).
  const deferredBrokerFilter = useDeferredValue(brokerFilter)
  const [entryPeriod, setEntryPeriod] = useState<EntryPeriodFilter | undefined>()
  const [entryPeriodPreset, setEntryPeriodPreset] = useState<DatePresetKey | undefined>()
  const [dateType, setDateType] = useState<LeadDateFilterType>('Created')
  const [brokers, setBrokers] = useState<User[]>([])
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [detailsActiveTab, setDetailsActiveTab] = useState('details')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const focusedLeadIdRef = useRef<string | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [generateSaleModalOpen, setGenerateSaleModalOpen] = useState(false)
  const [pendingSaleStageTransitionIds, setPendingSaleStageTransitionIds] = useState<Set<string>>(() => new Set())
  const saleModalLeadIdRef = useRef<string | null>(null)
  const [generatingSale, setGeneratingSale] = useState(false)
  const [acceptingLeadId, setAcceptingLeadId] = useState<string | null>(null)
  // Lead just accepted from the board: shows contact, WhatsApp and pipeline shortcuts.
  const [acceptedLead, setAcceptedLead] = useState<Lead | null>(null)
  const [rejectingLeadId, setRejectingLeadId] = useState<string | null>(null)
  const [generatingSaleCardId, setGeneratingSaleCardId] = useState<string | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loadingSaleData, setLoadingSaleData] = useState(false)
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [stagesLoading, setStagesLoading] = useState(false)
  const [requiredStageTypes, setRequiredStageTypes] = useState<RequiredStageType[]>([])
  const [stageModalOpen, setStageModalOpen] = useState(false)
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null)
  const [savingStage, setSavingStage] = useState(false)
  const [pendingStageChange, setPendingStageChange] = useState<{
    leadId: string
    targetStageId: string
    position?: { beforeLeadId?: string; afterLeadId?: string }
  } | null>(null)
  const [tags, setTags] = useState<TagModel[]>([])
  const [businessStatuses, setBusinessStatuses] = useState<LeadBusinessStatus[]>([])
  const [businessStatusUpdatingLeadId, setBusinessStatusUpdatingLeadId] = useState<string | null>(null)
  const [tagsModalOpen, setTagsModalOpen] = useState(false)
  const [leadForTags, setLeadForTags] = useState<Lead | null>(null)
  const [savingLeadTags, setSavingLeadTags] = useState(false)
  const [tagManagementModalOpen, setTagManagementModalOpen] = useState(false)
  const [savingTag, setSavingTag] = useState(false)
  const quickTagTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({})
  const quickTagSnapshotsRef = useRef<Record<string, Lead['tags']>>({})

  useEffect(() => () => {
    Object.values(quickTagTimersRef.current).forEach(clearTimeout)
  }, [])
  const [visitModalOpen, setVisitModalOpen] = useState(false)
  const [visitModalMode, setVisitModalMode] = useState<LeadVisitModalMode>('entry')
  const [visitModalLead, setVisitModalLead] = useState<Lead | null>(null)
  const [visitModalRestorePayload, setVisitModalRestorePayload] = useState<MoveLeadToStageVisitPayload | null>(null)
  const [savingVisit, setSavingVisit] = useState(false)
  const [closingModalOpen, setClosingModalOpen] = useState(false)
  const [closingModalMode, setClosingModalMode] = useState<LeadVisitModalMode>('entry')
  const [closingModalLead, setClosingModalLead] = useState<Lead | null>(null)
  const [closingModalRestorePayload, setClosingModalRestorePayload] = useState<MoveLeadToStageClosingPayload | null>(null)
  const [savingClosing, setSavingClosing] = useState(false)
  const [qualificationModalOpen, setQualificationModalOpen] = useState(false)
  const [qualificationModalLead, setQualificationModalLead] = useState<Lead | null>(null)
  const [savingQualification, setSavingQualification] = useState(false)
  const [noResponseModalOpen, setNoResponseModalOpen] = useState(false)
  const [noResponseModalLead, setNoResponseModalLead] = useState<Lead | null>(null)
  const [savingNoResponse, setSavingNoResponse] = useState(false)
  const [responseUpdatingLeadId, setResponseUpdatingLeadId] = useState<string | null>(null)
  const [abandonModalLead, setAbandonModalLead] = useState<Lead | null>(null)
  const [abandonSubmitting, setAbandonSubmitting] = useState(false)
  const [noResponseStatus, setNoResponseStatus] = useState<Exclude<LeadResponseStatus, 'NONE'>>('NO_RESPONSE')
  const [responseFilters, setResponseFilters] = useState<Record<string, ResponseFilter>>({})
  // Internal filters of activity columns: all | scheduled (pending) | done
  const [visitFilter, setVisitFilter] = useState<'all' | 'scheduled' | 'done'>('all')
  const [closingFilter, setClosingFilter] = useState<'all' | 'scheduled' | 'done'>('all')
  const [qualificationFilter, setQualificationFilter] = useState<'all' | 'qualified' | 'notQualified'>('all')
  const filterScope = user && (tenant?.organizationId ?? user.organizationId)
    ? `${tenant?.organizationId ?? user.organizationId}:${user.id}`
    : null
  const [restoredFilterScope, setRestoredFilterScope] = useState<string | null>(null)

  const hasActiveFilters =
    searchTerm.length > 0 || originFilter !== null || brokerFilter !== null || entryPeriod !== undefined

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
  const dragPointerRef = useRef({ x: 0, y: 0 })
  const columnAutoScrollFrameRef = useRef<number | null>(null)
  // Each column publishes its displayed (sorted/paginated) list here so drag
  // handlers can resolve the neighbor ids of a positional drop.
  const columnListsRef = useRef<Map<string, Lead[]>>(new Map())
  const registerVisibleLeads = useCallback((stageId: string, list: Lead[]) => {
    columnListsRef.current.set(stageId, list)
  }, [])
  const leadsRef = useRef<Lead[]>(leads)
  leadsRef.current = leads
  const entryPeriodRef = useRef<EntryPeriodFilter | undefined>(entryPeriod)
  entryPeriodRef.current = entryPeriod
  const dateTypeRef = useRef<LeadDateFilterType>(dateType)
  dateTypeRef.current = dateType

  useEffect(() => {
    if (!filterScope || !user) return

    const organizationId = tenant?.organizationId ?? user.organizationId
    if (!organizationId) return

    const storageKey = getLeadKanbanFiltersKey(organizationId, user.id)
    let stored: Partial<PersistedLeadKanbanFilters> | null = null

    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) {
        const parsed: unknown = JSON.parse(raw)
        if (
          parsed &&
          typeof parsed === 'object' &&
          'version' in parsed &&
          (parsed as { version?: unknown }).version === LEAD_KANBAN_FILTERS_VERSION
        ) {
          stored = parsed as Partial<PersistedLeadKanbanFilters>
        }
      }
    } catch {
      localStorage.removeItem(storageKey)
    }

    setSearchTerm(typeof stored?.searchTerm === 'string' ? stored.searchTerm : '')
    setOriginFilter(stored?.originFilter ?? null)
    // A regional master is connected to a store through the active tenant in
    // the JWT and must see that store's full pipeline by default. Never carry
    // the home user's id as an implicit broker filter into the active store.
    setBrokerFilter(
      isRegionalMaster
        ? null
        : stored && 'brokerFilter' in stored
          ? (stored.brokerFilter ?? null)
          : isAdminEquivalent
            ? user.id
            : null,
    )
    const storedPreset = stored?.entryPeriodPreset
    const restoredPreset = isDatePresetKey(storedPreset) ? storedPreset : undefined
    const restoredPresetRange = restoredPreset ? resolveDatePreset(restoredPreset) : undefined
    const restoredPeriod = restoredPresetRange ? toEntryPeriod(restoredPresetRange) : stored?.entryPeriod
    const restoredDateType: LeadDateFilterType = stored?.dateType === 'Moved' ? 'Moved' : 'Created'
    setEntryPeriod(restoredPeriod)
    setEntryPeriodPreset(restoredPresetRange ? restoredPreset : undefined)
    setDateType(restoredDateType)
    // Update the refs right away so the first board load already uses the
    // restored filter instead of waiting for the next render/poll.
    entryPeriodRef.current = restoredPeriod
    dateTypeRef.current = restoredDateType
    const restoredResponseFilters = stored?.responseFilters ?? {}
    const restoredBrokerFilter = isRegionalMaster
      ? null
      : stored && 'brokerFilter' in stored
        ? (stored.brokerFilter ?? null)
        : isAdminEquivalent
          ? user.id
          : null
    setResponseFilters(
      Object.fromEntries(
        Object.entries(restoredResponseFilters).filter(
          ([, value]) =>
            value !== 'expired' || (isAdminEquivalent && restoredBrokerFilter !== null),
        ),
      ),
    )
    setVisitFilter(stored?.visitFilter ?? 'all')
    setClosingFilter(stored?.closingFilter ?? 'all')
    setQualificationFilter(stored?.qualificationFilter ?? 'all')
    setRestoredFilterScope(filterScope)
  }, [filterScope, isAdminEquivalent, isRegionalMaster, tenant?.organizationId, user])

  useEffect(() => {
    if (!filterScope || restoredFilterScope !== filterScope || !user) return

    const organizationId = tenant?.organizationId ?? user.organizationId
    if (!organizationId) return

    const persisted: PersistedLeadKanbanFilters = {
      version: LEAD_KANBAN_FILTERS_VERSION,
      searchTerm,
      originFilter,
      brokerFilter,
      entryPeriod,
      entryPeriodPreset,
      dateType,
      responseFilters,
      visitFilter,
      closingFilter,
      qualificationFilter,
    }

    try {
      localStorage.setItem(
        getLeadKanbanFiltersKey(organizationId, user.id),
        JSON.stringify(persisted),
      )
    } catch {
      // Storage can be unavailable or full; filtering still works in memory.
    }
  }, [
    brokerFilter,
    closingFilter,
    dateType,
    entryPeriod,
    entryPeriodPreset,
    filterScope,
    qualificationFilter,
    restoredFilterScope,
    responseFilters,
    searchTerm,
    originFilter,
    tenant?.organizationId,
    user,
    visitFilter,
  ])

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

      if (originFilter !== null && (lead.leadOrigin ?? null) !== originFilter) return false

      if (deferredBrokerFilter !== null && lead.assignedBrokerId !== deferredBrokerFilter) return false

      return true
    })
  }, [leads, searchTerm, originFilter, deferredBrokerFilter])

  const loadLeads = useCallback(async (period: EntryPeriodFilter | undefined = entryPeriod) => {
    setLoading(true)
    try {
      const data = await getLeads(period ? { ...period, dateType: dateTypeRef.current } : period)
      setLeads(await mergeLeadsPreservingRefs(leadsRef.current, data))
    } catch (error) {
      ui.error('Erro ao carregar leads')
    } finally {
      setLoading(false)
    }
  }, [entryPeriod, ui])

  const loadExpiredLeads = useCallback(async (
    period: EntryPeriodFilter | undefined = entryPeriod,
    page = expiredPage,
    selectedBrokerId = brokerFilter,
  ) => {
    // Admin-equivalent users must explicitly select a broker before the
    // expired history is queried. Without that selection, keep it hidden.
    if (isAdminEquivalent && !selectedBrokerId) {
      setExpiredLeads([])
      setExpiredTotal(0)
      return
    }

    setExpiredLoading(true)
    try {
      const result = await getExpiredLeads(page, 20, period, selectedBrokerId ?? undefined)
      setExpiredLeads(result.items)
      setExpiredTotal(result.totalItems)
    } catch {
      ui.error('Erro ao carregar leads expirados')
    } finally {
      setExpiredLoading(false)
    }
  }, [entryPeriod, expiredPage, brokerFilter, isAdminEquivalent, ui])

  const loadLockedLeads = useCallback(async (
    period: EntryPeriodFilter | undefined = entryPeriod,
    page = lockedPage,
    selectedBrokerId = brokerFilter,
  ) => {
    if (isAdminEquivalent && !selectedBrokerId) {
      setLockedLeads([])
      setLockedTotal(0)
      return
    }
    setLockedLoading(true)
    try {
      const result = await getLockedLeads(page, 20, period, selectedBrokerId ?? undefined)
      setLockedLeads(result.items)
      setLockedTotal(result.totalItems)
    } catch {
      ui.error('Erro ao carregar leads comprados em outro funil')
    } finally {
      setLockedLoading(false)
    }
  }, [entryPeriod, lockedPage, brokerFilter, isAdminEquivalent, ui])

  const loadStages = useCallback(async () => {
    setStagesLoading(true)
    try {
      const data = await getPipelineStagesByType(PipelineType.Lead)
      setStages([...data].sort((a, b) => a.order - b.order))
    } catch (error) {
      ui.error('Erro ao carregar etapas do funil')
    } finally {
      setStagesLoading(false)
    }
  }, [ui])

  const handleAcceptLead = useCallback((lead: Lead) => {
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
          const updated = await acceptLead(lead.id)
          ui.success('Lead aceito com sucesso.')
          setAcceptedLead(updated)
          await loadLeads()
        } catch (error) {
          ui.error('Você não pode aceitar este lead.')
        } finally {
          setAcceptingLeadId(null)
        }
      },
    })
  }, [ui, loadLeads])

  const handleRejectLead = useCallback((lead: Lead) => {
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
  }, [ui, loadLeads])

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
    filteredLeads.forEach((lead) => {
      if (grouped[lead.pipelineStageId]) {
        grouped[lead.pipelineStageId].push(lead)
      } else {
        // Lead belongs to a stage that was deleted/renamed or not loaded
        grouped[orphanStage.id].push(lead)
      }
    })

    // Order every column by the effective board rank: an explicit BoardOrder
    // (manual drag) wins; otherwise the rank is derived from stage-entry
    // recency so the last lead to enter a stage stays on top. In the
    // LEAD_ACCEPTED stage the automatic order equals the order of acceptance
    // (StageEnteredAt is stamped together with AcceptedAt).
    const boardRank = (lead: Lead) =>
      lead.boardOrder ?? -new Date(lead.stageEnteredAt ?? lead.createdAt).getTime()

    const byStageEntryDesc = (a: Lead, b: Lead) => boardRank(a) - boardRank(b)

    Object.keys(grouped).forEach((stageId) => {
      grouped[stageId].sort(byStageEntryDesc)
    })

    stages.forEach((stage) => {
      const responseFilter = responseFilters[stage.id] ?? 'all'
      if (stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry) {
        return
      }

      if (responseFilter === 'noResponse') {
        grouped[stage.id] = (grouped[stage.id] ?? []).filter((lead) => Boolean(lead.responseStatus && lead.responseStatus !== 'NONE'))
      } else if (responseFilter === 'withResponse') {
        grouped[stage.id] = (grouped[stage.id] ?? []).filter((lead) => !lead.responseStatus || lead.responseStatus === 'NONE')
      }
    })

    if (visitFilter !== 'all' || closingFilter !== 'all' || qualificationFilter !== 'all') {
      stages.forEach((stage) => {
        const code = stage.requiredStageType?.code
        if (code === REQUIRED_STAGE_CODES.LeadVisit && visitFilter !== 'all') {
          grouped[stage.id] = (grouped[stage.id] ?? []).filter((lead) =>
            visitFilter === 'done'
              ? Boolean(lead.visitDoneAt)
              : Boolean(lead.visitScheduled) && !lead.visitDoneAt,
          )
        }
        if (code === REQUIRED_STAGE_CODES.LeadClosing && closingFilter !== 'all') {
          grouped[stage.id] = (grouped[stage.id] ?? []).filter((lead) =>
            closingFilter === 'done'
              ? Boolean(lead.closingDoneAt)
              : Boolean(lead.closingScheduled) && !lead.closingDoneAt,
          )
        }
        if (code === REQUIRED_STAGE_CODES.Qualification && qualificationFilter !== 'all') {
          grouped[stage.id] = (grouped[stage.id] ?? []).filter((lead) =>
            qualificationFilter === 'qualified'
              ? lead.isQualified === true
              : lead.isQualified === false,
          )
        }
      })
    }

    return grouped
  }, [filteredLeads, stages, orphanStage, visitFilter, closingFilter, qualificationFilter, responseFilters])

  const handleResponseFilterChange = useCallback((stageId: string, value: ResponseFilter) => {
    setResponseFilters((previous) => ({ ...previous, [stageId]: value }))

    if (value === 'expired') {
      setExpiredPage(1)
      void loadExpiredLeads(entryPeriod, 1, brokerFilter)
    } else if (value === 'lockedBySale') {
      setLockedPage(1)
      void loadLockedLeads(entryPeriod, 1, brokerFilter)
    } else if (responseFilters[stageId] === 'expired') {
      setExpiredLeads([])
      setExpiredTotal(0)
      setExpiredPage(1)
      setLockedLeads([])
      setLockedTotal(0)
      setLockedPage(1)
    }
    if (value !== 'lockedBySale' && responseFilters[stageId] === 'lockedBySale') {
      setLockedLeads([])
      setLockedTotal(0)
      setLockedPage(1)
    }
  }, [entryPeriod, brokerFilter, responseFilters, loadExpiredLeads, loadLockedLeads])

  const handleExpiredPageChange = useCallback((page: number) => {
    setExpiredPage(page)
    void loadExpiredLeads(entryPeriod, page, brokerFilter)
  }, [entryPeriod, brokerFilter, loadExpiredLeads])

  const handleLockedPageChange = useCallback((page: number) => {
    setLockedPage(page)
    void loadLockedLeads(entryPeriod, page, brokerFilter)
  }, [entryPeriod, brokerFilter, loadLockedLeads])

  const handleEntryPeriodChange = useCallback((dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates?.[0] && dates[1]) {
      const period = toEntryPeriod([dates[0], dates[1]])
      setEntryPeriod(period)
      setEntryPeriodPreset(matchDatePreset(dates[0], dates[1]))
      void loadLeads(period)
      if (responseFilters[stages.find((stage) => stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry)?.id ?? ''] === 'expired') {
        setExpiredPage(1)
        void loadExpiredLeads(period, 1, brokerFilter)
      }
      if (responseFilters[stages.find((stage) => stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry)?.id ?? ''] === 'lockedBySale') {
        setLockedPage(1)
        void loadLockedLeads(period, 1, brokerFilter)
      }
      return
    }

    setEntryPeriod(undefined)
    setEntryPeriodPreset(undefined)
    void loadLeads({})
    if (responseFilters[stages.find((stage) => stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry)?.id ?? ''] === 'expired') {
      setExpiredPage(1)
      void loadExpiredLeads({}, 1, brokerFilter)
    }
    if (responseFilters[stages.find((stage) => stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry)?.id ?? ''] === 'lockedBySale') {
      setLockedPage(1)
      void loadLockedLeads({}, 1, brokerFilter)
    }
  }, [stages, responseFilters, brokerFilter, loadLeads, loadExpiredLeads, loadLockedLeads])

  const handleClearFilters = useCallback(() => {
    setSearchTerm('')
    setOriginFilter(null)
    setBrokerFilter(null)
    setEntryPeriod(undefined)
    setEntryPeriodPreset(undefined)
    setDateType('Created')
    dateTypeRef.current = 'Created'
    const entryStageId = stages.find(
      (stage) => stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry,
    )?.id
    if (entryStageId) {
      setResponseFilters((previous) => ({ ...previous, [entryStageId]: 'all' }))
    }
    setExpiredLeads([])
    setExpiredTotal(0)
    setExpiredPage(1)
    setLockedLeads([])
    setLockedTotal(0)
    setLockedPage(1)
    void loadLeads({})
  }, [stages, loadLeads])

  const handleExport = useCallback(async (stage: PipelineStage, format: 'xlsx' | 'pdf') => {
    try {
      await downloadLeadsReport(format, {
        ...entryPeriod,
        dateType: entryPeriod ? dateType : undefined,
        search: searchTerm,
        origin: originFilter,
        assignedBrokerIds: brokerFilter ? [brokerFilter] : undefined,
        pipelineStageId: stage.id,
        visitFilter:
          stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadVisit && visitFilter !== 'all'
            ? visitFilter
            : undefined,
        closingFilter:
          stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadClosing && closingFilter !== 'all'
            ? closingFilter
            : undefined,
        qualificationFilter:
          stage.requiredStageType?.code === REQUIRED_STAGE_CODES.Qualification && qualificationFilter !== 'all'
            ? qualificationFilter
            : undefined,
      })
    } catch {
      ui.error('Não foi possível exportar o relatório')
    }
  }, [entryPeriod, dateType, searchTerm, originFilter, brokerFilter, visitFilter, closingFilter, qualificationFilter, ui])

  const handleDateTypeChange = useCallback((value: LeadDateFilterType) => {
    setDateType(value)
    dateTypeRef.current = value
    if (entryPeriod) {
      void loadLeads(entryPeriod)
    }
  }, [entryPeriod, loadLeads])

  const refreshLeadsSilently = async () => {
    try {
      const data = await getLeads(
        entryPeriodRef.current ? { ...entryPeriodRef.current, dateType: dateTypeRef.current } : undefined,
      )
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

      setLeads(await mergeLeadsPreservingRefs(leadsRef.current, data))
    } catch (error) {
      console.error('Silent lead refresh failed', error)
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
      const data = await getTags('Lead')
      setTags(data)
    } catch (error) {
      console.error('Error loading tags:', error)
    }
  }

  const loadBusinessStatuses = async () => {
    try {
      const data = await getLeadBusinessStatuses()
      setBusinessStatuses(data)
    } catch (error) {
      console.error('Error loading lead business statuses:', error)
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
      loadBusinessStatuses()
    }

    loadAll()

    const interval = setInterval(() => {
      setIsNight(isNightWindow())
      if (!isDraggingRef.current && !isNightWindow()) {
        refreshLeadsSilently()
      }
    }, POLL_INTERVAL_MS)

    return () => clearInterval(interval)
  }, [])

  // Persisted filters can be restored after the initial load (e.g. when the
  // auth user arrives late); reload the board with them right away.
  useEffect(() => {
    if (!restoredFilterScope) return
    void loadLeads(entryPeriodRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restoredFilterScope])

  // Reload the whole page every 2h so relative shortcuts ("Hoje"...) are
  // recomputed. Filters survive through localStorage. Postponed while the
  // user is dragging or has a modal/drawer open.
  useEffect(() => {
    const loadedAt = Date.now()
    const interval = setInterval(() => {
      if (Date.now() - loadedAt < PAGE_RELOAD_INTERVAL_MS) return
      if (isDraggingRef.current || hasOpenOverlay()) return
      window.location.reload()
    }, PAGE_RELOAD_CHECK_MS)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const focusLeadId = (location.state as { focusLeadId?: string } | null)?.focusLeadId
    if (!focusLeadId || !leads.length || focusedLeadIdRef.current === focusLeadId) return

    const lead = leads.find((item) => item.id === focusLeadId)
    if (!lead) return

    focusedLeadIdRef.current = focusLeadId
    setSearchTerm(lead.name)
    setSelectedLead(lead)
    setDetailsModalOpen(true)
    navigate(location.pathname, { replace: true, state: null })
  }, [leads, location.pathname, location.state, navigate])

  const setSaleStageTransitionPending = (leadId: string, pending: boolean) => {
    setPendingSaleStageTransitionIds((current) => {
      const next = new Set(current)
      if (pending) next.add(leadId)
      else next.delete(leadId)
      return next
    })
  }

  const closeGenerateSaleModal = (leadId?: string) => {
    if (leadId && saleModalLeadIdRef.current !== leadId) return
    saleModalLeadIdRef.current = null
    setGenerateSaleModalOpen(false)
  }

  const maybeOpenSaleModalForEntry = (lead: Lead, destinationStage?: PipelineStage, transitionPending = false) => {
    const stage = destinationStage ?? stages.find((item) => item.id === lead.pipelineStageId) ?? lead.pipelineStage
    if (stage?.requiredStageType?.code !== REQUIRED_STAGE_CODES.CompanySigned || lead.saleId != null || generateSaleModalOpen || saleModalLeadIdRef.current !== null) return false

    saleModalLeadIdRef.current = lead.id
    setSelectedLead({ ...lead, pipelineStageId: stage.id, pipelineStage: stage })
    setGenerateSaleModalOpen(true)
    if (transitionPending) setSaleStageTransitionPending(lead.id, true)
    return true
  }

  const handleDragStart = (_event: DragStartEvent) => {
    // Keep drag state out of the board component. The overlay subscribes to
    // dnd-kit directly, so starting a drag does not rerender every card.
    isDraggingRef.current = true
  }

  const stopColumnAutoScroll = useCallback(() => {
    if (columnAutoScrollFrameRef.current !== null) {
      cancelAnimationFrame(columnAutoScrollFrameRef.current)
      columnAutoScrollFrameRef.current = null
    }
  }, [])

  // dnd-kit can choose the page as the scroll ancestor when the draggable is
  // inside a virtualized column. Keep auto-scroll scoped to the column under
  // the pointer instead of allowing the whole Kanban page to move.
  const runColumnAutoScroll = useCallback(() => {
    if (!isDraggingRef.current) {
      columnAutoScrollFrameRef.current = null
      return
    }

    const { x, y } = dragPointerRef.current
    const containers = Array.from(
      document.querySelectorAll<HTMLDivElement>('[data-kanban-scroll-container="true"]'),
    )
    const container = containers.find((candidate) => {
      const rect = candidate.getBoundingClientRect()
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
    })

    if (container) {
      const rect = container.getBoundingClientRect()
      const edgeSize = 64
      let speed = 0
      if (y < rect.top + edgeSize && container.scrollTop > 0) {
        speed = -Math.max(4, ((rect.top + edgeSize - y) / edgeSize) * 18)
      } else if (
        y > rect.bottom - edgeSize &&
        container.scrollTop + container.clientHeight < container.scrollHeight
      ) {
        speed = Math.max(4, ((y - (rect.bottom - edgeSize)) / edgeSize) * 18)
      }
      if (speed !== 0) container.scrollBy({ top: speed, behavior: 'auto' })
    }

    columnAutoScrollFrameRef.current = requestAnimationFrame(runColumnAutoScroll)
  }, [])

  const handleDragMove = useCallback((event: DragMoveEvent) => {
    const activator = event.activatorEvent as PointerEvent
    dragPointerRef.current = {
      x: activator.clientX + event.delta.x,
      y: activator.clientY + event.delta.y,
    }
    if (columnAutoScrollFrameRef.current === null) {
      columnAutoScrollFrameRef.current = requestAnimationFrame(runColumnAutoScroll)
    }
  }, [runColumnAutoScroll])

  // Resolves the insertion point of a positional drop. Returns null when the
  // destination cannot receive an explicit position (sorted/auxiliary views).
  const computeDropTarget = (
    event: DragEndEvent,
  ): { stageId: string; index: number } | null => {
    const { over, activatorEvent, delta } = event
    if (!over) return null

    const overData = over.data.current as
      | { type?: string; stageId?: string; index?: number; positionable?: boolean }
      | undefined
    const pointerY = (activatorEvent as PointerEvent).clientY + delta.y

    if (overData?.type === 'card' && overData.stageId) {
      const placeAfter = pointerY > over.rect.top + over.rect.height / 2
      return { stageId: overData.stageId, index: (overData.index ?? 0) + (placeAfter ? 1 : 0) }
    }

    if (overData?.type === 'column') {
      if (overData.positionable === false) return null
      const list = columnListsRef.current.get(over.id as string) ?? []
      return { stageId: over.id as string, index: list.length }
    }

    return null
  }

  const handleDragCancel = useCallback(() => {
    isDraggingRef.current = false
    stopColumnAutoScroll()
  }, [stopColumnAutoScroll])

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    isDraggingRef.current = false
    stopColumnAutoScroll()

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

    // Prevent dragging assigned leads that haven't been accepted yet (unless admin)
    const isAdmin = isAdminEquivalent
    if (
      !isAdmin &&
      activeLead.assignedBrokerId &&
      activeLead.status === LeadStatus.AwaitingAcceptance &&
      !activeLead.acceptedAt
    ) {
      ui.error('Este lead precisa ser aceito antes de ser movido para outra etapa')
      return
    }

    const overData = over.data.current as { type?: string } | undefined
    const overLead = overData?.type === 'card' ? leads.find((l) => l.id === overId) : undefined
    const currentStageId = activeLead.pipelineStageId
    const targetStageId = overLead ? overLead.pipelineStageId : overId
    const targetStage = stages.find((s) => s.id === targetStageId)

    if (!targetStage) return

    const sameStage = currentStageId === targetStageId

    // Resolve neighbor ids around the insertion index. The dragged card is
    // excluded from the list so before/after never point back at itself.
    let beforeLeadId: string | undefined
    let afterLeadId: string | undefined
    const dropTarget = computeDropTarget(event)
    if (dropTarget && dropTarget.stageId === targetStageId) {
      const fullList = columnListsRef.current.get(targetStageId) ?? []
      const withoutActive = fullList.filter((l) => l.id !== activeId)
      let index = dropTarget.index

      if (sameStage) {
        const currentIndex = fullList.findIndex((l) => l.id === activeId)
        if (index > currentIndex) index -= 1
        beforeLeadId = index > 0 ? withoutActive[index - 1]?.id : undefined
        afterLeadId = withoutActive[index]?.id

        // Dropping on the card's own current slot changes nothing
        const currentBefore = currentIndex > 0 ? fullList[currentIndex - 1]?.id : undefined
        const currentAfter = currentIndex < fullList.length - 1 ? fullList[currentIndex + 1]?.id : undefined
        if (beforeLeadId === currentBefore && afterLeadId === currentAfter) return
      } else {
        beforeLeadId = index > 0 ? withoutActive[index - 1]?.id : undefined
        afterLeadId = withoutActive[index]?.id
      }
    }
    const position = beforeLeadId || afterLeadId
      ? { beforeLeadId, afterLeadId }
      : undefined

    // Mirrors the server-side effective-rank midpoint for the optimistic update
    const rankOf = (id?: string) => {
      const neighbor = id ? leads.find((l) => l.id === id) : undefined
      return neighbor
        ? neighbor.boardOrder ?? -new Date(neighbor.stageEnteredAt ?? neighbor.createdAt).getTime()
        : undefined
    }
    const beforeRank = rankOf(beforeLeadId)
    const afterRank = rankOf(afterLeadId)
    const localBoardOrder =
      beforeRank != null && afterRank != null ? (beforeRank + afterRank) / 2
        : beforeRank != null ? beforeRank + 1000
          : afterRank != null ? afterRank - 1000
            : undefined

    if (sameStage) {
      // Pure reorder inside the column: no stage transition, no entry gates.
      if (!position) return
      const previousLeads = [...leads]
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === activeId ? { ...lead, boardOrder: localBoardOrder ?? lead.boardOrder } : lead,
        ),
      )
      try {
        const movedLead = await moveLeadToStage(activeId, targetStageId, position)
        setLeads((prev) => prev.map((lead) => (lead.id === movedLead.id ? movedLead : lead)))
      } catch {
        setLeads(previousLeads)
        ui.error('Erro ao reordenar o lead')
      }
      return
    }

    const currentStage = stages.find((s) => s.id === currentStageId)

    // Reaching "Assinado Construtora" starts the sale conversion flow. Keep the
    // lead in its current stage until the sale form is successfully submitted.
    if (targetStage.requiredStageType?.code === REQUIRED_STAGE_CODES.CompanySigned) {
      // Leaving FECHAMENTO toward ASSINADO without a recorded closing asks
      // whether the closing already happened before opening the sale modal.
      if (
        currentStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadClosing &&
        !activeLead.closingDoneAt
      ) {
        setPendingStageChange({ leadId: activeId, targetStageId: targetStage.id, position })
        setClosingModalLead(activeLead)
        setClosingModalMode('exit')
        setClosingModalOpen(true)
        return
      }

      if (!activeLead.closingDoneAt) {
        ui.error('O lead precisa concluir a etapa de Fechamento antes de ir para Assinado Construtora')
        return
      }

      maybeOpenSaleModalForEntry(activeLead, targetStage)
      return
    }

    // Entry-stage lock applies only to leads that have not been accepted.
    // Manually created leads assigned to a broker are already accepted and
    // may be moved normally even if their selected initial stage is LEAD_ENTRY.
    if (
      currentStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry &&
      !activeLead.acceptedAt &&
      targetStage.requiredStageType?.code !== REQUIRED_STAGE_CODES.LeadAccepted
    ) {
      ui.error('Este lead precisa ser aceito antes de ser movido para outra etapa')
      return
    }

    // Analysis-stage gate: a lead cannot advance to a column positioned after
    // the LEAD_IN_ANALYSIS column without having entered it first
    // (sentToAnalysisAt stamped).
    const analysisStage = stages.find((s) => s.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadInAnalysis)
    if (
      analysisStage &&
      targetStage.order > analysisStage.order &&
      !activeLead.sentToAnalysisAt
    ) {
      ui.error('Este lead precisa passar pela etapa de análise antes de ser movido para esta etapa')
      return
    }

    // Entering a LEAD_VISIT stage requires the visit modal unless the lead
    // already has a completed visit recorded. In that case, preserve the
    // existing visit data and move directly without asking again.
    if (
      targetStage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadVisit &&
      !activeLead.visitDoneAt
    ) {
      setPendingStageChange({ leadId: activeId, targetStageId: targetStage.id, position })
      setVisitModalLead(activeLead)
      setVisitModalMode('entry')
      setVisitModalOpen(true)
      return
    }

    // Exiting a LEAD_VISIT stage without a confirmed visit requires the
    // confirmation modal BEFORE any other destination handling (including the
    // analysis form). Moving to LEAD_LOST moves directly (no modal).
    if (
      currentStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadVisit &&
      targetStage.requiredStageType?.code !== REQUIRED_STAGE_CODES.LeadLost &&
      !activeLead.visitDoneAt
    ) {
      setPendingStageChange({ leadId: activeId, targetStageId: targetStage.id, position })
      setVisitModalLead(activeLead)
      setVisitModalMode('exit')
      setVisitModalOpen(true)
      return
    }

    // Special handling for LEAD_REQUIRES_UPDATE and LEAD_IN_ANALYSIS stages - open modal first
    if (
      targetStage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadRequiresUpdate ||
      targetStage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadInAnalysis
    ) {
      setPendingStageChange({ leadId: activeId, targetStageId: targetStage.id, position })
      setEditingLead(activeLead)
      setEditModalOpen(true)
      return
    }

    if (targetStage.requiredStageType?.code === REQUIRED_STAGE_CODES.Qualification) {
      setPendingStageChange({ leadId: activeId, targetStageId: targetStage.id, position })
      setQualificationModalLead(activeLead)
      setQualificationModalOpen(true)
      return
    }

    if (
      targetStage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadClosing &&
      !activeLead.closingDoneAt
    ) {
      setPendingStageChange({ leadId: activeId, targetStageId: targetStage.id, position })
      setClosingModalLead(activeLead)
      setClosingModalMode('entry')
      setClosingModalOpen(true)
      return
    }

    if (
      currentStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadClosing &&
      targetStage.requiredStageType?.code !== REQUIRED_STAGE_CODES.LeadLost &&
      !activeLead.closingDoneAt
    ) {
      setPendingStageChange({ leadId: activeId, targetStageId: targetStage.id, position })
      setClosingModalLead(activeLead)
      setClosingModalMode('exit')
      setClosingModalOpen(true)
      return
    }

    const previousLeads = [...leads]

    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === activeId
          ? {
              ...lead,
              pipelineStageId: targetStage.id,
              pipelineStage: targetStage,
              stageEnteredAt: new Date().toISOString(),
              boardOrder: position ? localBoardOrder : null,
            }
          : lead
      )
    )

    const saleModalOpened = maybeOpenSaleModalForEntry(activeLead, targetStage, true)

    try {
      const movedLead = await moveLeadToStage(activeId, targetStage.id, position)
      setLeads((prev) => prev.map((lead) => (lead.id === movedLead.id ? movedLead : lead)))
      if (saleModalOpened) setSaleStageTransitionPending(activeId, false)
      ui.success('Lead movido com sucesso')
    } catch (error) {
      setLeads(previousLeads)
      if (saleModalOpened) {
        setSaleStageTransitionPending(activeId, false)
        closeGenerateSaleModal(activeId)
      }
      ui.error('Erro ao mover o lead')
    }
  }

  const handleVisitModalSubmit = async (payload: MoveLeadToStageVisitPayload) => {
    if (!pendingStageChange) return
    const previousLeads = [...leads]
    const targetStage = stages.find((s) => s.id === pendingStageChange.targetStageId)
    const leadBeingMoved = leads.find((lead) => lead.id === pendingStageChange.leadId) ?? visitModalLead
    const saleModalOpened = targetStage && leadBeingMoved
      ? maybeOpenSaleModalForEntry(leadBeingMoved, targetStage, true)
      : false
    if (saleModalOpened) {
      setVisitModalRestorePayload(payload)
      setVisitModalOpen(false)
    }
    setSavingVisit(true)
    try {
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === pendingStageChange.leadId
            ? {
                ...lead,
                pipelineStageId: pendingStageChange.targetStageId,
                pipelineStage: targetStage ?? lead.pipelineStage,
                stageEnteredAt: new Date().toISOString(),
                // Optimistically reflect the visit payload on the card
                visitScheduled: visitModalMode === 'entry' ? Boolean(payload.visitScheduledFor) : lead.visitScheduled,
                visitDate: payload.visitScheduledFor ?? (visitModalMode === 'entry' ? undefined : lead.visitDate),
                visitDoneAt: payload.visitDoneAt ?? (visitModalMode === 'entry' ? undefined : lead.visitDoneAt),
              }
            : lead
        )
      )
      const updated = await moveLeadToStage(
        pendingStageChange.leadId,
        pendingStageChange.targetStageId,
        { ...payload, ...pendingStageChange.position },
      )
      setLeads((prev) => prev.map((lead) => (lead.id === updated.id ? updated : lead)))
      if (saleModalOpened) setSaleStageTransitionPending(pendingStageChange.leadId, false)
      ui.success('Lead movido com sucesso')
      setVisitModalOpen(false)
      setVisitModalLead(null)
      setVisitModalRestorePayload(null)
      setPendingStageChange(null)
    } catch (error) {
      setLeads(previousLeads)
      if (saleModalOpened) {
        setSaleStageTransitionPending(pendingStageChange.leadId, false)
        closeGenerateSaleModal(pendingStageChange.leadId)
        setVisitModalOpen(true)
      }
      ui.error('Erro ao mover o lead')
    } finally {
      setSavingVisit(false)
    }
  }

  const handleClosingModalSubmit = async (payload: MoveLeadToStageClosingPayload) => {
    if (!pendingStageChange) return
    const previousLeads = [...leads]
    const targetStage = stages.find((stage) => stage.id === pendingStageChange.targetStageId)
    if (!targetStage) return

    const leadBeingMoved = leads.find((lead) => lead.id === pendingStageChange.leadId)
    const isCompanySignedTarget =
      targetStage.requiredStageType?.code === REQUIRED_STAGE_CODES.CompanySigned

    // FECHAMENTO → ASSINADO: the backend never accepts a direct stage move into
    // COMPANY_SIGNED. Record the closing via a marker-only move (same stage) and
    // then open the sale modal, which performs the real transition on generate.
    if (isCompanySignedTarget) {
      if (payload.closingNotPerformed || !payload.closingDoneAt || !leadBeingMoved) {
        ui.info('Fechamento não realizado; o lead permanece na etapa de Fechamento.')
        setClosingModalOpen(false)
        setClosingModalLead(null)
        setClosingModalRestorePayload(null)
        setPendingStageChange(null)
        return
      }

      setSavingClosing(true)
      try {
        const updated = await moveLeadToStage(leadBeingMoved.id, leadBeingMoved.pipelineStageId, {
          closingDoneAt: payload.closingDoneAt,
        })
        setLeads((prev) => prev.map((lead) => (lead.id === updated.id ? updated : lead)))
        ui.success('Fechamento registrado com sucesso')
        setClosingModalOpen(false)
        setClosingModalLead(null)
        setClosingModalRestorePayload(null)
        setPendingStageChange(null)
        maybeOpenSaleModalForEntry(updated, targetStage)
      } catch {
        ui.error('Erro ao registrar o fechamento')
      } finally {
        setSavingClosing(false)
      }
      return
    }

    const { businessStatusId, ...movePayload } = payload
    setSavingClosing(true)
    try {
      // Closing-entry confirmation captures the business status the analysis
      // ended with; persist it before the stage move when it changed.
      if (
        closingModalMode === 'entry' &&
        businessStatusId &&
        leadBeingMoved &&
        businessStatusId !== leadBeingMoved.businessStatus?.id
      ) {
        const statusUpdated = await updateLeadBusinessStatus(leadBeingMoved.id, businessStatusId)
        setLeads((prev) => prev.map((lead) => (lead.id === statusUpdated.id ? statusUpdated : lead)))
      }

      setLeads((prev) => prev.map((lead) =>
        lead.id === pendingStageChange.leadId
          ? {
              ...lead,
              pipelineStageId: pendingStageChange.targetStageId,
              pipelineStage: targetStage,
              stageEnteredAt: new Date().toISOString(),
              closingScheduled: closingModalMode === 'entry' ? Boolean(payload.closingScheduledFor) : lead.closingScheduled,
              closingDate: payload.closingScheduledFor ?? (closingModalMode === 'entry' ? undefined : lead.closingDate),
              closingDoneAt: payload.closingDoneAt ?? (closingModalMode === 'entry' ? undefined : lead.closingDoneAt),
            }
          : lead,
      ))

      const updated = await moveLeadToStage(
        pendingStageChange.leadId,
        pendingStageChange.targetStageId,
        { ...movePayload, ...pendingStageChange.position },
      )
      setLeads((prev) => prev.map((lead) => (lead.id === updated.id ? updated : lead)))
      ui.success('Lead movido com sucesso')
      setClosingModalOpen(false)
      setClosingModalLead(null)
      setClosingModalRestorePayload(null)
      setPendingStageChange(null)
    } catch {
      setLeads(previousLeads)
      ui.error('Erro ao registrar o fechamento')
    } finally {
      setSavingClosing(false)
    }
  }

  const handleQualificationModalSubmit = async (payload: MoveLeadToStageQualificationPayload) => {
    if (!pendingStageChange) return
    const previousLeads = [...leads]
    const targetStage = stages.find((stage) => stage.id === pendingStageChange.targetStageId)
    if (!targetStage) return

    setSavingQualification(true)
    try {
      setLeads((prev) => prev.map((lead) =>
        lead.id === pendingStageChange.leadId
          ? {
              ...lead,
              pipelineStageId: targetStage.id,
              pipelineStage: targetStage,
              stageEnteredAt: new Date().toISOString(),
              isQualified: payload.isQualified,
              qualificationReason: payload.qualificationReason ?? null,
            }
          : lead,
      ))

      const updated = await moveLeadToStage(
        pendingStageChange.leadId,
        targetStage.id,
        { ...payload, ...pendingStageChange.position },
      )
      setLeads((prev) => prev.map((lead) => (lead.id === updated.id ? updated : lead)))
      ui.success('Qualificação registrada com sucesso')
      setQualificationModalOpen(false)
      setQualificationModalLead(null)
      setPendingStageChange(null)
    } catch {
      setLeads(previousLeads)
      ui.error('Erro ao registrar a qualificação')
    } finally {
      setSavingQualification(false)
    }
  }

  const handleMarkResponse = useCallback((lead: Lead) => {
    const isNoResponseStage =
      lead.pipelineStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadAccepted ||
      lead.pipelineStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry ||
      lead.pipelineStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadNoResponse

    if (isNoResponseStage) {
      setNoResponseStatus('NO_RESPONSE')
      setNoResponseModalLead(lead)
      setNoResponseModalOpen(true)
      return
    }

    ui.confirm({
      title: 'Marcar lead como "Parou de responder"?',
      content: `O lead permanecerá na etapa atual, mas será ocultado da visão padrão do Kanban.`,
      okText: 'Confirmar',
      cancelText: 'Cancelar',
      onOk: async () => {
        setNoResponseStatus('STOPPED_RESPONDING')
        setSavingNoResponse(true)
        setResponseUpdatingLeadId(lead.id)
        try {
          const updated = await updateLeadResponseStatus(lead.id, {
            status: 'STOPPED_RESPONDING',
          })
          setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
          ui.success('Lead marcado como parou de responder')
        } catch {
          ui.error('Erro ao atualizar o status de resposta')
          throw new Error('Não foi possível atualizar o status de resposta.')
        } finally {
          setSavingNoResponse(false)
          setResponseUpdatingLeadId(null)
        }
      },
    })
  }, [ui])

  const handleReactivateResponse = useCallback((lead: Lead) => {
    ui.confirm({
      title: 'Reativar este lead?',
      content: 'O lead permanecerá na etapa atual e apenas o marcador de resposta será removido.',
      okText: 'Reativar',
      cancelText: 'Cancelar',
      onOk: async () => {
        setResponseUpdatingLeadId(lead.id)
        try {
          const updated = await updateLeadResponseStatus(lead.id, { status: 'NONE' })
          setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
          ui.success('Lead reativado com sucesso')
        } catch {
          ui.error('Não foi possível reativar o lead')
        } finally {
          setResponseUpdatingLeadId(null)
        }
      },
    })
  }, [ui])

  const handleAbandonSubmit = async (reason: LeadDiscardReason, notes: string) => {
    if (!abandonModalLead) return
    setAbandonSubmitting(true)
    try {
      await discardLead(abandonModalLead.id, { reason, notes })
      setLeads((prev) => prev.filter((lead) => lead.id !== abandonModalLead.id))
      setAbandonModalLead(null)
      ui.success('Lead enviado para a fila administrativa')
    } catch {
      ui.error('Não foi possível abandonar o lead')
    } finally {
      setAbandonSubmitting(false)
    }
  }

  const handleDeleteLead = useCallback((lead: Lead) => {
    ui.confirm({
      title: 'Excluir este lead?',
      content: 'Esta ação remove o lead e seu histórico de atribuições permanentemente. Não pode ser desfeita.',
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteLead(lead.id)
          setLeads((prev) => prev.filter((item) => item.id !== lead.id))
          ui.success('Lead excluído')
        } catch {
          ui.error('Não foi possível excluir o lead. Verifique se ele possui uma venda vinculada.')
        }
      },
    })
  }, [ui])

  const handleNoResponseModalSubmit = async (payload: Omit<UpdateLeadResponseStatusPayload, 'status'>) => {
    if (!noResponseModalLead) return
    const leadId = noResponseModalLead.id
    const previousLeads = [...leads]
    setSavingNoResponse(true)
    setResponseUpdatingLeadId(leadId)
    try {
      const updated = await updateLeadResponseStatus(leadId, {
        ...payload,
        status: noResponseStatus,
      })
      setLeads((prev) => prev.map((lead) => (lead.id === updated.id ? updated : lead)))
      ui.success('Status de resposta atualizado')
      setNoResponseModalOpen(false)
      setNoResponseModalLead(null)
    } catch {
      setLeads(previousLeads)
      ui.error('Erro ao atualizar o status de resposta')
    } finally {
      setSavingNoResponse(false)
      setResponseUpdatingLeadId(null)
    }
  }

  const handleGenerateSale = useCallback((lead: Lead) => {
    saleModalLeadIdRef.current = lead.id
    setSelectedLead(lead)
    setGenerateSaleModalOpen(true)
  }, [])

  const handleGenerateSaleSubmit = async (leadId: string, payload: GenerateSaleDTO) => {
    if (pendingSaleStageTransitionIds.has(leadId)) return
    setGeneratingSale(true)
    setGeneratingSaleCardId(leadId)
    try {
      await generateSaleFromLead(leadId, payload)
      ui.success('Venda gerada com sucesso!')
      closeGenerateSaleModal(leadId)
      await loadLeads()
    } catch (error) {
      ui.error('Erro ao gerar venda')
    } finally {
      setGeneratingSale(false)
      setGeneratingSaleCardId(null)
    }
  }

  const handleViewDetails = useCallback((lead: Lead) => {
    setSelectedLead(lead)
    setDetailsModalOpen(true)
  }, [])

  const handleEdit = useCallback((lead: Lead) => {
    setEditingLead(lead)
    setEditModalOpen(true)
  }, [])

  const handleEditTags = useCallback((lead: Lead) => {
    setLeadForTags(lead)
    setTagsModalOpen(true)
  }, [])

  const handleQuickTagsChange = useCallback((lead: Lead, tagIds: string[]) => {
    if (!(lead.id in quickTagSnapshotsRef.current)) {
      quickTagSnapshotsRef.current[lead.id] = lead.tags
    }

    const nextTags = tagIds
      .map((tagId) => tags.find((tag) => tag.id === tagId))
      .filter((tag): tag is TagModel => Boolean(tag))

    setLeads((previousLeads) => previousLeads.map((item) => (
      item.id === lead.id ? { ...item, tags: nextTags } : item
    )))
    setSelectedLead((previous) => (
      previous?.id === lead.id ? { ...previous, tags: nextTags } : previous
    ))

    const existingTimer = quickTagTimersRef.current[lead.id]
    if (existingTimer) {
      clearTimeout(existingTimer)
    }

    quickTagTimersRef.current[lead.id] = setTimeout(async () => {
      try {
        const updatedLead = await setLeadTags(lead.id, tagIds)
        setLeads((previousLeads) => previousLeads.map((item) => (
          item.id === updatedLead.id ? updatedLead : item
        )))
        setSelectedLead((previous) => (
          previous?.id === updatedLead.id ? updatedLead : previous
        ))
      } catch {
        const previousTags = quickTagSnapshotsRef.current[lead.id]
        setLeads((previousLeads) => previousLeads.map((item) => (
          item.id === lead.id ? { ...item, tags: previousTags } : item
        )))
        setSelectedLead((previous) => (
          previous?.id === lead.id ? { ...previous, tags: previousTags } : previous
        ))
        ui.error('Erro ao atualizar as tags do lead')
      } finally {
        delete quickTagTimersRef.current[lead.id]
        delete quickTagSnapshotsRef.current[lead.id]
      }
    }, 1200)
  }, [tags, ui])

  const handleQuickBusinessStatusChange = useCallback(async (lead: Lead, businessStatusId: string) => {
    setBusinessStatusUpdatingLeadId(lead.id)
    try {
      const updatedLead = await updateLeadBusinessStatus(lead.id, businessStatusId)
      setLeads((previousLeads) => previousLeads.map((item) => (
        item.id === updatedLead.id ? updatedLead : item
      )))
      ui.success('Status do lead atualizado')
    } catch {
      ui.error('Erro ao atualizar o status do lead')
    } finally {
      setBusinessStatusUpdatingLeadId(null)
    }
  }, [ui])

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
      await createTag(name, color, description, 'Lead')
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

  const resolveBrokerName = useCallback((lead: Lead | undefined): string | undefined => {
    if (!lead?.assignedBrokerId) return undefined
    if (lead.assignedBrokerName) return lead.assignedBrokerName
    const broker = brokers.find(b => b.id === lead.assignedBrokerId)
    return broker?.name
  }, [brokers])

  const handleOpenCreateStage = () => {
    setEditingStage(null)
    setStageModalOpen(true)
  }

  const headerActionMenuItems: MenuProps['items'] = [
    {
      key: 'new-lead',
      label: 'Novo Lead',
      icon: <Plus size={16} weight="bold" />,
    },
    ...(isAdminEquivalent
      ? [
          { type: 'divider' as const },
          {
            key: 'manage-tags',
            label: 'Gerenciar Tags',
            icon: <TagIcon size={16} weight="regular" />,
          },
          {
            key: 'new-stage',
            label: 'Nova Etapa',
            icon: <Plus size={16} weight="bold" />,
          },
        ]
      : []),
  ]

  const handleHeaderActionMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'new-lead') setCreateModalOpen(true)
    if (key === 'manage-tags') setTagManagementModalOpen(true)
    if (key === 'new-stage') handleOpenCreateStage()
  }

  const handleRenameStage = useCallback((stage: PipelineStage) => {
    setEditingStage(stage)
    setStageModalOpen(true)
  }, [])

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

  const handleDeleteStage = useCallback((stage: PipelineStage) => {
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
  }, [ui, loadStages])

  const handleMoveStage = useCallback(async (stage: PipelineStage, direction: -1 | 1) => {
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
  }, [stages, ui, loadStages])

  // Memoized per-stage-code header controls: passing a new <Segmented> element
  // on every render would defeat KanbanColumn's memoization.
  const visitHeaderExtra = useMemo(() => (
    <Segmented
      size="small"
      block
      value={visitFilter}
      onChange={(value) => setVisitFilter(value as typeof visitFilter)}
      options={[
        { value: 'all', label: 'Todas' },
        { value: 'scheduled', label: 'Agendadas' },
        { value: 'done', label: 'Realizadas' },
      ]}
    />
  ), [visitFilter])

  const closingHeaderExtra = useMemo(() => (
    <Segmented
      size="small"
      block
      value={closingFilter}
      onChange={(value) => setClosingFilter(value as typeof closingFilter)}
      options={[
        { value: 'all', label: 'Todos' },
        { value: 'scheduled', label: 'Agendados' },
        { value: 'done', label: 'Realizados' },
      ]}
    />
  ), [closingFilter])

  const qualificationHeaderExtra = useMemo(() => (
    <Segmented
      size="small"
      block
      value={qualificationFilter}
      onChange={(value) => setQualificationFilter(value as typeof qualificationFilter)}
      options={[
        { value: 'all', label: 'Todos' },
        { value: 'qualified', label: 'Aptos' },
        { value: 'notQualified', label: 'Não aptos' },
      ]}
    />
  ), [qualificationFilter])

  const containerStyle: React.CSSProperties = {
    height: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--app-base-bg)',
    padding: isMobile ? '8px 12px 12px' : '8px 24px 16px',
    overflow: 'hidden',
  }

  // Keep modal/detail state outside the DnD subtree. Opening a lead detail
  // modal should not rebuild every sortable column and card.
  const boardContent = useMemo(() => (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      autoScroll={false}
      measuring={{
        droppable: {
          strategy: MeasuringStrategy.WhileDragging,
        },
      }}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      {stages.map((stage, index) => (
        <KanbanColumn
          key={stage.id}
          stage={stage}
          leads={leadsByStage[stage.id] ?? EMPTY_LEADS}
          onRegisterVisibleLeads={registerVisibleLeads}
          onEdit={handleEdit}
          onClick={handleViewDetails}
          onGenerateSale={handleGenerateSale}
          generatingSaleId={generatingSaleCardId}
          resolveBrokerName={resolveBrokerName}
          onAcceptLead={handleAcceptLead}
          currentUserId={user?.id}
          acceptingLeadId={acceptingLeadId}
          onRejectLead={handleRejectLead}
          rejectingLeadId={rejectingLeadId}
          onRenameStage={isAdminEquivalent ? handleRenameStage : undefined}
          onDeleteStage={isAdminEquivalent ? handleDeleteStage : undefined}
          onMoveStage={isAdminEquivalent ? handleMoveStage : undefined}
          canMoveLeft={index > 0}
          canMoveRight={index < stages.length - 1}
          canManageStages={isAdminEquivalent}
          onExport={handleExport}
          onEditTags={handleEditTags}
          availableTags={tags}
          onQuickTagsChange={handleQuickTagsChange}
          availableBusinessStatuses={businessStatuses}
          onQuickBusinessStatusChange={handleQuickBusinessStatusChange}
          businessStatusUpdatingLeadId={businessStatusUpdatingLeadId}
          isAdmin={isAdminEquivalent}
          responseFilter={responseFilters[stage.id] ?? 'all'}
          onResponseFilterChange={handleResponseFilterChange}
          expiredLeads={
            stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry
              ? expiredLeads
              : undefined
          }
          expiredLeadCount={
            stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry
              ? expiredTotal
              : undefined
          }
          showExpiredFilter={
            (user?.profileType === ProfileType.BROKER ||
              (isAdminEquivalent && brokerFilter !== null)) &&
            stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry
          }
          expiredLoading={expiredLoading}
          expiredPage={expiredPage}
          onExpiredPageChange={handleExpiredPageChange}
          lockedLeads={
            stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry
              ? lockedLeads
              : undefined
          }
          lockedLeadCount={
            stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry
              ? lockedTotal
              : undefined
          }
          lockedLoading={lockedLoading}
          lockedPage={lockedPage}
          onLockedPageChange={handleLockedPageChange}
          onMarkResponse={handleMarkResponse}
          onReactivateResponse={handleReactivateResponse}
          onAbandonLead={setAbandonModalLead}
          onDeleteLead={handleDeleteLead}
          responseUpdatingLeadId={responseUpdatingLeadId}
          headerExtra={
            stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadVisit
              ? visitHeaderExtra
              : stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadClosing
                ? closingHeaderExtra
                : stage.requiredStageType?.code === REQUIRED_STAGE_CODES.Qualification
                  ? qualificationHeaderExtra
                  : undefined
          }
        />
      ))}

      {leadsByStage[orphanStage.id]?.length > 0 && (
        <KanbanColumn
          key={orphanStage.id}
          stage={orphanStage}
          leads={leadsByStage[orphanStage.id]}
          onRegisterVisibleLeads={registerVisibleLeads}
          onEdit={handleEdit}
          onClick={handleViewDetails}
          onGenerateSale={handleGenerateSale}
          generatingSaleId={generatingSaleCardId}
          resolveBrokerName={resolveBrokerName}
          currentUserId={user?.id}
          canManageStages={false}
          onEditTags={handleEditTags}
          availableTags={tags}
          onQuickTagsChange={handleQuickTagsChange}
          availableBusinessStatuses={businessStatuses}
          onQuickBusinessStatusChange={handleQuickBusinessStatusChange}
          businessStatusUpdatingLeadId={businessStatusUpdatingLeadId}
          isAdmin={isAdminEquivalent}
          responseFilter={responseFilters[orphanStage.id] ?? 'all'}
          onResponseFilterChange={handleResponseFilterChange}
          onMarkResponse={handleMarkResponse}
          onReactivateResponse={handleReactivateResponse}
          onAbandonLead={setAbandonModalLead}
          onDeleteLead={handleDeleteLead}
          responseUpdatingLeadId={responseUpdatingLeadId}
        />
      )}

      <ActiveLeadOverlay
        leads={leads}
        onEdit={handleEdit}
        onGenerateSale={handleGenerateSale}
        generatingSaleId={generatingSaleCardId}
      />
    </DndContext>
  ), [
    sensors,
    handleDragEnd,
    handleDragMove,
    handleDragCancel,
    registerVisibleLeads,
    stages,
    leadsByStage,
    handleEdit,
    handleViewDetails,
    handleGenerateSale,
    generatingSaleCardId,
    resolveBrokerName,
    handleAcceptLead,
    user?.id,
    acceptingLeadId,
    handleRejectLead,
    rejectingLeadId,
    isAdminEquivalent,
    handleRenameStage,
    handleDeleteStage,
    handleMoveStage,
    handleExport,
    handleEditTags,
    tags,
    handleQuickTagsChange,
    businessStatuses,
    handleQuickBusinessStatusChange,
    businessStatusUpdatingLeadId,
    responseFilters,
    handleResponseFilterChange,
    expiredLeads,
    expiredTotal,
    brokerFilter,
    expiredLoading,
    expiredPage,
    handleExpiredPageChange,
    lockedLeads,
    lockedTotal,
    lockedLoading,
    lockedPage,
    handleLockedPageChange,
    handleMarkResponse,
    handleReactivateResponse,
    handleDeleteLead,
    responseUpdatingLeadId,
    visitHeaderExtra,
    closingHeaderExtra,
    qualificationHeaderExtra,
    orphanStage,
    leads,
  ])

  const headerStyle: React.CSSProperties = {
    marginBottom: '8px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const inputStyle: React.CSSProperties = {
    width: isMobile ? '100%' : '300px',
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
  }

  const selectStyle: React.CSSProperties = {
    width: isMobile ? '100%' : '180px',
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

  const modalContentStyle: React.CSSProperties = {
    padding: '24px',
    color: 'var(--app-base-text)',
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
          filterLabel="Filtros de leads"
          filters={
            <>
              <Input
                size={isMobile ? 'large' : 'small'}
                placeholder="Buscar por nome, e-mail ou telefone..."
                prefix={<MagnifyingGlass size={18} weight="regular" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={inputStyle}
              />

              <Select<LeadDateFilterType>
                size={isMobile ? 'large' : 'small'}
                value={dateType}
                onChange={handleDateTypeChange}
                options={DATE_TYPE_OPTIONS}
                aria-label="Tipo de data"
                style={{ ...selectStyle, width: isMobile ? '100%' : '140px' }}
              />

              <DatePicker.RangePicker
                size={isMobile ? 'large' : 'small'}
                value={entryPeriod ? [dayjs(entryPeriod.startDate), dayjs(entryPeriod.endDate)] : null}
                onChange={handleEntryPeriodChange}
                presets={getDateRangePresets()}
                format="DD/MM/YYYY"
                placeholder={dateType === 'Moved' ? ['Movimentação inicial', 'Movimentação final'] : ['Data inicial', 'Data final']}
                style={{ ...selectStyle, width: isMobile ? '100%' : '250px' }}
              />

              <Select
                size={isMobile ? 'large' : 'small'}
                placeholder="Filtrar por origem"
                value={originFilter}
                onChange={(value) => setOriginFilter(value ?? null)}
                allowClear
                style={selectStyle}
              >
                {[...LEAD_ORIGIN_OPTIONS]
                  .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }))
                  .map(({ value, label, disabled }) => (
                    <Select.Option key={value} value={value} disabled={disabled}>
                      {label}
                    </Select.Option>
                  ))}
              </Select>

              {isAdminEquivalent && (
                <Select
                  size={isMobile ? 'large' : 'small'}
                  placeholder="Filtrar por Corretor"
                  value={brokerFilter}
                  onChange={(value) => {
                    const nextBrokerId = value ?? null
                    setBrokerFilter(nextBrokerId)

                    const entryStageId = stages.find(
                      (stage) => stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry,
                    )?.id
                    if (entryStageId && responseFilters[entryStageId] === 'expired') {
                      setExpiredPage(1)
                      if (nextBrokerId) {
                        void loadExpiredLeads(entryPeriod, 1, nextBrokerId)
                      } else {
                        setResponseFilters((previous) => ({ ...previous, [entryStageId]: 'all' }))
                        setExpiredLeads([])
                        setExpiredTotal(0)
                      }
                    }
                  }}
                  allowClear
                  style={selectStyle}
                >
                  {[...brokers]
                    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
                    .map((broker) => (
                      <Select.Option key={broker.id} value={broker.id}>
                        {broker.name}
                      </Select.Option>
                    ))}
                </Select>
              )}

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
          actionLabel="Ações de leads"
          actions={
            <>
              {isNight && (
                <Tooltip title="Atualizar agora">
                  <Button
                    type="text"
                    icon={<ArrowClockwise size={20} weight="bold" />}
                    onClick={() => void refreshLeadsSilently()}
                    aria-label="Atualizar leads"
                    style={overflowButtonStyle}
                  />
                </Tooltip>
              )}
              <Dropdown
                menu={{ items: headerActionMenuItems, onClick: handleHeaderActionMenuClick }}
                trigger={['click']}
                placement="bottomRight"
              >
              <Tooltip title="Ações de leads">
                <Button
                  type="text"
                  icon={<DotsThreeVertical size={20} weight="bold" />}
                  aria-label="Ações de leads"
                  style={overflowButtonStyle}
                />
              </Tooltip>
              </Dropdown>
            </>
          }
        />
      </div>

      <div style={boardStyle}>
        {boardContent}
      </div>

      <Modal
        open={acceptedLead !== null}
        onCancel={() => setAcceptedLead(null)}
        footer={null}
        width={480}
        centered
        destroyOnClose
      >
        {acceptedLead && (
          <LeadAcceptedSummary
            lead={acceptedLead}
            onGoToPipeline={() => setAcceptedLead(null)}
          />
        )}
      </Modal>

      <Modal
        open={detailsModalOpen}
        onCancel={() => setDetailsModalOpen(false)}
        footer={[
          ...(detailsActiveTab === 'details' && selectedLead && (canViewLeadContact(selectedLead, user) || selectedLead.assignedBrokerId === user?.id)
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
          <LeadDetailsTabs
            lead={selectedLead}
            resolveBrokerName={resolveBrokerName}
            availableTags={tags}
            onTagsChange={handleQuickTagsChange}
            onActiveTabChange={setDetailsActiveTab}
          />
        )}
      </Modal>

      <LeadFormModal
        open={editModalOpen}
        onCancel={() => {
          setEditModalOpen(false)
          setPendingStageChange(null)
          setEditingLead(null)
        }}
        suppressSuccessMessage={Boolean(pendingStageChange)}
        requireAnalysisEntry={
          stages.find((s) => s.id === pendingStageChange?.targetStageId)?.requiredStageType?.code ===
          REQUIRED_STAGE_CODES.LeadInAnalysis
        }
        onDiscarded={() => {
          void loadLeads()
        }}
        onSaved={async (updatedLead) => {
          // Handle pending stage change to "Em Análise" without reloading the
          // whole pipeline. The stage endpoint returns the complete lead, so
          // replace only this card after the transition succeeds.
          if (pendingStageChange) {
            const previousLeads = [...leads]
            const targetStage = stages.find((s) => s.id === pendingStageChange.targetStageId)
            try {
              setLeads((prev) =>
                prev.map((lead) =>
                  lead.id === pendingStageChange.leadId
                    ? {
                        ...lead,
                        ...updatedLead,
                        pipelineStageId: pendingStageChange.targetStageId,
                        pipelineStage: targetStage ?? lead.pipelineStage,
                        stageEnteredAt: new Date().toISOString(),
                      }
                    : lead
                )
              )
              const movedLead = await moveLeadToStage(
                pendingStageChange.leadId,
                pendingStageChange.targetStageId,
                pendingStageChange.position,
              )
              setLeads((prev) => prev.map((lead) => (lead.id === movedLead.id ? movedLead : lead)))
              ui.success('Lead movido com sucesso')
            } catch (error) {
              setLeads(previousLeads)
              ui.error('Erro ao mover o lead para Em Análise')
            } finally {
              setPendingStageChange(null)
            }
          } else {
            // Regular edits also update only the saved card.
            setLeads((prev) => prev.map((lead) => (lead.id === updatedLead.id ? updatedLead : lead)))
          }
          setDetailsModalOpen(false)
          setEditingLead(null)
        }}
        initialValues={editingLead || undefined}
      />

      <LeadFormModal
        open={createModalOpen}
        availableStages={stages}
        stagesLoading={stagesLoading}
        onCancel={() => setCreateModalOpen(false)}
        onSaved={(createdLead) => {
          maybeOpenSaleModalForEntry(createdLead)
          void loadLeads()
        }}
      />

      <LeadVisitModal
        open={visitModalOpen}
        mode={visitModalMode}
        lead={visitModalLead}
        initialPayload={visitModalRestorePayload}
        submitting={savingVisit}
        onCancel={() => {
          setVisitModalOpen(false)
          setVisitModalLead(null)
          setVisitModalRestorePayload(null)
          setPendingStageChange(null)
        }}
        onSubmit={(payload) => {
          if ('closingScheduledFor' in payload || 'closingNotPerformed' in payload) return
          void handleVisitModalSubmit(payload as MoveLeadToStageVisitPayload)
        }}
      />

      <LeadVisitModal
        open={closingModalOpen}
        mode={closingModalMode}
        activity="closing"
        lead={closingModalLead}
        initialPayload={closingModalRestorePayload}
        submitting={savingClosing}
        businessStatuses={businessStatuses}
        onCancel={() => {
          if (savingClosing) return
          setClosingModalOpen(false)
          setClosingModalLead(null)
          setClosingModalRestorePayload(null)
          setPendingStageChange(null)
        }}
        onSubmit={(payload) => handleClosingModalSubmit(payload as MoveLeadToStageClosingPayload)}
      />

      <LeadQualificationModal
        open={qualificationModalOpen}
        lead={qualificationModalLead}
        submitting={savingQualification}
        onCancel={() => {
          if (savingQualification) return
          setQualificationModalOpen(false)
          setQualificationModalLead(null)
          setPendingStageChange(null)
        }}
        onSubmit={handleQualificationModalSubmit}
      />

      <LeadNoResponseModal
        open={noResponseModalOpen}
        lead={noResponseModalLead}
        responseStatus={noResponseStatus}
        submitting={savingNoResponse}
        onCancel={() => {
          if (savingNoResponse) return
          setNoResponseModalOpen(false)
          setNoResponseModalLead(null)
        }}
        onSubmit={handleNoResponseModalSubmit}
      />

      <LeadAbandonModal
        open={Boolean(abandonModalLead)}
        lead={abandonModalLead}
        submitting={abandonSubmitting}
        onCancel={() => {
          if (!abandonSubmitting) setAbandonModalLead(null)
        }}
        onSubmit={handleAbandonSubmit}
      />

      <LeadConversionModal
        open={generateSaleModalOpen}
        lead={selectedLead}
        companies={companies}
        properties={properties}
        loadingSaleData={loadingSaleData}
        submitting={generatingSale}
        stageTransitionPending={Boolean(selectedLead && pendingSaleStageTransitionIds.has(selectedLead.id))}
        onCancel={() => closeGenerateSaleModal()}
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

      <LeadTagsModal
        open={tagsModalOpen}
        lead={leadForTags}
        tags={tags}
        submitting={savingLeadTags}
        canManageTags={isAdminEquivalent}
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
