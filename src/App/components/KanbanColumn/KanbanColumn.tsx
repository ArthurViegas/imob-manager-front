import React, { memo, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { theme, Dropdown, Select, Tooltip, Spin, Pagination, Card, Typography, type MenuProps } from 'antd'
import { DotsThreeVertical, PencilSimple, Trash, ArrowLeft, ArrowRight, Info, DownloadSimple, MicrosoftExcelLogo, FilePdf } from '@phosphor-icons/react'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { Lead, LeadStatus } from '../../../types/lead'
import { PipelineStage } from '../../../types/pipelineStage'
import { stageFunctionMenuItems } from '../../../utils/pipelineStageMenu'
import LeadCard from '../LeadCard/LeadCard'
import type { Tag } from '../../../types/tag'
import type { LeadBusinessStatus } from '../../../types/leadBusinessStatus'
import type { ExpiredLeadCard as ExpiredLeadCardData, LockedLeadCard as LockedLeadCardData } from '../../../services/leadService'
import ExpiredLeadCard from '../ExpiredLeadCard/ExpiredLeadCard'

type SortOption = 'alphabeticalAsc' | 'alphabeticalDesc' | 'createdAsc' | 'createdDesc'
export type ResponseFilter = 'all' | 'noResponse' | 'withResponse' | 'expired' | 'lockedBySale'

interface KanbanColumnProps {
  stage: PipelineStage
  leads: Lead[]
  onEdit: (lead: Lead) => void
  onClick?: (lead: Lead) => void
  onGenerateSale?: (lead: Lead) => void
  generatingSaleId?: string | null
  resolveBrokerName?: (lead: Lead) => string | undefined
  onAcceptLead?: (lead: Lead) => void
  currentUserId?: string
  acceptingLeadId?: string | null
  onRejectLead?: (lead: Lead) => void
  rejectingLeadId?: string | null
  onRenameStage?: (stage: PipelineStage) => void
  onDeleteStage?: (stage: PipelineStage) => void
  onMoveStageLeft?: (stage: PipelineStage) => void
  onMoveStageRight?: (stage: PipelineStage) => void
  canMoveLeft?: boolean
  canMoveRight?: boolean
  canManageStages?: boolean
  onExport?: (stage: PipelineStage, format: 'xlsx' | 'pdf') => void
  onEditTags?: (lead: Lead) => void
  availableTags?: Tag[]
  onQuickTagsChange?: (lead: Lead, tagIds: string[]) => void
  availableBusinessStatuses?: LeadBusinessStatus[]
  onQuickBusinessStatusChange?: (lead: Lead, businessStatusId: string) => Promise<void> | void
  businessStatusUpdatingLeadId?: string | null
  isAdmin?: boolean
  responseFilter: ResponseFilter
  onResponseFilterChange: (value: ResponseFilter) => void
  onMarkResponse?: (lead: Lead) => void
  onReactivateResponse?: (lead: Lead) => void
  onAbandonLead?: (lead: Lead) => void
  onDeleteLead?: (lead: Lead) => void
  responseUpdatingLeadId?: string | null
  expiredLeads?: ExpiredLeadCardData[]
  expiredLeadCount?: number
  showExpiredFilter?: boolean
  expiredLoading?: boolean
  expiredPage?: number
  onExpiredPageChange?: (page: number) => void
  lockedLeads?: LockedLeadCardData[]
  lockedLeadCount?: number
  lockedLoading?: boolean
  lockedPage?: number
  onLockedPageChange?: (page: number) => void
  // Optional control rendered between the column header and the card list
  // (e.g. the internal filter of the LEAD_VISIT column)
  headerExtra?: React.ReactNode
}

const KanbanColumn: React.FC<KanbanColumnProps> = memo(({ stage, leads, onEdit, onClick, onGenerateSale, generatingSaleId, resolveBrokerName, onAcceptLead, currentUserId, acceptingLeadId, onRejectLead, rejectingLeadId, onRenameStage, onDeleteStage, onMoveStageLeft, onMoveStageRight, canMoveLeft, canMoveRight, canManageStages, onExport, onEditTags, availableTags, onQuickTagsChange, availableBusinessStatuses, onQuickBusinessStatusChange, businessStatusUpdatingLeadId, isAdmin, headerExtra, responseFilter, onResponseFilterChange, onMarkResponse, onReactivateResponse, onAbandonLead, onDeleteLead, responseUpdatingLeadId, expiredLeads = [], expiredLeadCount = 0, showExpiredFilter = false, expiredLoading = false, expiredPage = 1, onExpiredPageChange, lockedLeads = [], lockedLeadCount = 0, lockedLoading = false, lockedPage = 1, onLockedPageChange }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
  })
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [menuOpen, setMenuOpen] = useState(false)
  const [sortOption, setSortOption] = useState<SortOption | undefined>()

  const sortedLeads = React.useMemo(() => {
    if (!sortOption) return leads

    return [...leads].sort((a, b) => {
      if (sortOption === 'alphabeticalAsc' || sortOption === 'alphabeticalDesc') {
        const comparison = a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
        return sortOption === 'alphabeticalAsc' ? comparison : -comparison
      }

      const comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      return sortOption === 'createdAsc' ? comparison : -comparison
    })
  }, [leads, sortOption])

  const statusLabel = stage.name.toUpperCase()
  const statusColor = stage.color
  const isAwaitingAcceptanceStage = stage.requiredStageType?.code === 'LEAD_ENTRY'
  const effectiveResponseFilter =
    isAwaitingAcceptanceStage && responseFilter !== 'expired' && responseFilter !== 'lockedBySale' ? 'all' : responseFilter
  const leadCount = effectiveResponseFilter === 'expired' ? expiredLeadCount : effectiveResponseFilter === 'lockedBySale' ? lockedLeadCount : leads.length
  const responseStatusLabel = (
    stage.requiredStageType?.code === 'LEAD_ACCEPTED' ||
    stage.requiredStageType?.code === 'LEAD_ENTRY' ||
    stage.requiredStageType?.code === 'LEAD_NO_RESPONSE'
  )
    ? 'Sem resposta'
    : 'Parou de responder'

  const menuItems: MenuProps['items'] = [
    {
      key: 'export',
      label: 'Exportar relatório',
      icon: <DownloadSimple size={14} />,
      children: [
        {
          key: 'export-xlsx',
          label: 'Excel (.xlsx)',
          icon: <MicrosoftExcelLogo size={14} />,
        },
        {
          key: 'export-pdf',
          label: 'PDF (.pdf)',
          icon: <FilePdf size={14} />,
        },
      ],
    },
    ...(canManageStages
      ? [
          { type: 'divider' as const },
          ...stageFunctionMenuItems(stage),
          {
            key: 'move-left',
            label: 'Mover para a esquerda',
            icon: <ArrowLeft size={14} />,
            disabled: !canMoveLeft,
          },
          {
            key: 'move-right',
            label: 'Mover para a direita',
            icon: <ArrowRight size={14} />,
            disabled: !canMoveRight,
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
      : []),
  ]

  const handleMenuClick: MenuProps['onClick'] = ({ key, domEvent }) => {
    domEvent.stopPropagation()
    setMenuOpen(false)
    if (key === 'export-xlsx') onExport?.(stage, 'xlsx')
    if (key === 'export-pdf') onExport?.(stage, 'pdf')
    if (key === 'move-left') onMoveStageLeft?.(stage)
    if (key === 'move-right') onMoveStageRight?.(stage)
    if (key === 'rename') onRenameStage?.(stage)
    if (key === 'delete') onDeleteStage?.(stage)
  }

  const columnStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    minWidth: '300px',
    maxWidth: '350px',
    height: '100%',
    background: isDark ? 'rgba(255, 255, 255, 0.02)' : token.colorFillTertiary,
    borderRadius: '12px',
    border: isOver ? `1px solid ${token.colorPrimary}66` : `1px solid ${token.colorBorderSecondary}`,
    padding: '16px',
    transition: 'all 0.2s ease',
  }

  if (isOver) {
    columnStyle.background = `${token.colorPrimary}0D`
  }

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '10px',
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const commandsStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: '8px',
    minHeight: '32px',
    marginBottom: '12px',
    paddingTop: '8px',
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const headerLeftStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  }

  const statusDotStyle: React.CSSProperties = {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: statusColor,
    boxShadow: `0 0 12px ${statusColor}40`,
  }

  const titleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--app-base-text)',
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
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

  const menuButtonStyle: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    color: token.colorTextSecondary,
    cursor: 'pointer',
    padding: '2px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  const contentStyle: React.CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    minHeight: '100px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  }

  return (
    <div style={columnStyle}>
      <div style={headerStyle}>
        <div style={headerLeftStyle}>
          <div style={statusDotStyle} />
          <h3 style={titleStyle}>
            {statusLabel}
          </h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={countBadgeStyle}>
            {leadCount}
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
              <button
                type="button"
                style={menuButtonStyle}
                aria-label={`Descrição da função ${stage.requiredStageType.name}`}
                onClick={(e) => e.stopPropagation()}
              >
                <Info size={15} />
              </button>
            </Tooltip>
          )}
          <Dropdown
            menu={{ items: menuItems, onClick: handleMenuClick }}
            trigger={['click']}
            open={menuOpen}
            onOpenChange={setMenuOpen}
            placement="bottomRight"
          >
            <button
              type="button"
              style={menuButtonStyle}
              onClick={(e) => e.stopPropagation()}
              aria-label="Opções da etapa"
            >
              <DotsThreeVertical size={15} weight="bold" />
            </button>
          </Dropdown>
        </div>
      </div>

      <div style={commandsStyle}>
        <div style={{ display: 'flex', gap: 8, width: '100%' }}>
          <Select<SortOption>
            size="small"
            value={sortOption}
            onChange={(value) => setSortOption(value)}
            allowClear
            placeholder="Order by"
            aria-label="Ordenar leads por"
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
          <Select<ResponseFilter>
            size="small"
            value={effectiveResponseFilter}
            onChange={onResponseFilterChange}
            aria-label="Filtrar resposta dos leads"
            placeholder="Resposta"
            style={{ flex: 1, minWidth: 0, fontSize: '11px' }}
            options={[
              { value: 'all', label: isAwaitingAcceptanceStage ? 'Novos' : 'Todos' },
              ...(!isAwaitingAcceptanceStage
                ? [
                    { value: 'noResponse' as const, label: responseStatusLabel },
                    { value: 'withResponse' as const, label: 'Com resposta' },
                  ]
                : []),
              ...(showExpiredFilter ? [
                { value: 'expired' as const, label: 'Expirados' },
                { value: 'lockedBySale' as const, label: 'Comprou em outro funil' },
              ] : []),
            ]}
          />
        </div>
        {headerExtra && <div style={{ width: '100%', minWidth: 0 }}>{headerExtra}</div>}
      </div>

      <div
        ref={setNodeRef}
        style={contentStyle}
      >
        {effectiveResponseFilter === 'lockedBySale' ? (
          lockedLoading ? <Spin size="small" /> : (
            <>
              {lockedLeads.map((lead) => (
                <Card key={lead.leadId} size="small" style={{ marginBottom: 8, opacity: 0.88 }}>
                  <Typography.Text strong ellipsis={{ tooltip: lead.name }}>{lead.name}</Typography.Text>
                  <div style={{ color: token.colorTextSecondary, fontSize: 12, marginTop: 6 }}>
                    Comprou em outro funil · {lead.pipelineStageName ?? 'Etapa não informada'}
                  </div>
                  <div style={{ color: token.colorTextSecondary, fontSize: 12 }}>
                    Travado em {new Date(lead.lockedAt).toLocaleString('pt-BR')}
                  </div>
                </Card>
              ))}
              {lockedLeadCount > 20 && onLockedPageChange && (
                <Pagination size="small" current={lockedPage} pageSize={20} total={lockedLeadCount} onChange={onLockedPageChange} />
              )}
            </>
          )
        ) : effectiveResponseFilter === 'expired' ? (
          expiredLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
              <Spin />
            </div>
          ) : (
            <>
              {expiredLeads.map((lead) => <ExpiredLeadCard key={lead.leadId} lead={lead} />)}
              {expiredLeadCount > 20 && onExpiredPageChange && (
                <Pagination
                  current={expiredPage}
                  pageSize={20}
                  total={expiredLeadCount}
                  onChange={onExpiredPageChange}
                  showSizeChanger={false}
                  size="small"
                  style={{ marginTop: 8 }}
                />
              )}
            </>
          )
        ) : (
          <SortableContext items={sortedLeads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
            {sortedLeads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onEdit={onEdit}
                onClick={onClick}
                onGenerateSale={onGenerateSale}
                generatingSaleId={generatingSaleId}
                brokerName={resolveBrokerName?.(lead)}
                onAcceptLead={onAcceptLead}
                showAcceptanceActions={lead.status === LeadStatus.AwaitingAcceptance}
                canAcceptLead={lead.status === LeadStatus.AwaitingAcceptance && lead.assignedBrokerId === currentUserId}
                isAcceptingLead={acceptingLeadId === lead.id}
                onRejectLead={onRejectLead}
                canRejectLead={lead.status === LeadStatus.AwaitingAcceptance && lead.assignedBrokerId === currentUserId}
                isRejectingLead={rejectingLeadId === lead.id}
                isAwaitingAcceptance={
                  !isAdmin && (
                    lead.status === LeadStatus.AwaitingAcceptance &&
                    Boolean(lead.assignedBrokerId) &&
                    !lead.acceptedAt
                  )
                }
                onEditTags={onEditTags}
                availableTags={availableTags}
                onQuickTagsChange={onQuickTagsChange}
                availableBusinessStatuses={availableBusinessStatuses}
                onQuickBusinessStatusChange={onQuickBusinessStatusChange}
                businessStatusUpdating={businessStatusUpdatingLeadId === lead.id}
                onMarkResponse={onMarkResponse}
                onReactivateResponse={onReactivateResponse}
                onAbandonLead={onAbandonLead}
                onDeleteLead={onDeleteLead}
                canDeleteLead={(isAdmin || lead.ownerBrokerId === currentUserId) && !lead.saleId}
                responseUpdating={responseUpdatingLeadId === lead.id}
              />
            ))}
          </SortableContext>
        )}
      </div>
    </div>
  )
})

KanbanColumn.displayName = 'KanbanColumn'

export default KanbanColumn
