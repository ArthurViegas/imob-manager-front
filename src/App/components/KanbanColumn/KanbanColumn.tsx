import React, { memo, useEffect, useRef, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { useVirtualizer } from '@tanstack/react-virtual'
import { theme, Dropdown, Select, Tooltip, Spin, Pagination, Card, Typography, Button, type MenuProps } from 'antd'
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
import { REQUIRED_STAGE_CODES } from '../../../constants/pipelineConstants'

type SortOption = 'alphabeticalAsc' | 'alphabeticalDesc' | 'createdAsc' | 'createdDesc'
export type ResponseFilter = 'all' | 'noResponse' | 'withResponse' | 'expired' | 'lockedBySale'

interface ColumnPerformancePolicy {
  pageSize: number
  virtualized: boolean
  overscan: number
}

const getPerformancePolicy = (stage: PipelineStage): ColumnPerformancePolicy => {
  switch (stage.requiredStageType?.code) {
    case REQUIRED_STAGE_CODES.LeadEntry:
      return { pageSize: 30, virtualized: false, overscan: 4 }
    case REQUIRED_STAGE_CODES.LeadAccepted:
      return { pageSize: 50, virtualized: true, overscan: 5 }
    case REQUIRED_STAGE_CODES.CompanySigned:
      return { pageSize: 100, virtualized: true, overscan: 3 }
    default:
      return { pageSize: 30, virtualized: true, overscan: 4 }
  }
}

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
  onMoveStage?: (stage: PipelineStage, direction: -1 | 1) => void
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
  onResponseFilterChange: (stageId: string, value: ResponseFilter) => void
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
  // Publishes the column's displayed list (after sort/pagination) so drag
  // handlers can resolve neighbor ids for positional drops.
  onRegisterVisibleLeads?: (stageId: string, leads: Lead[]) => void
  // Insertion index highlighted while dragging over the column, or undefined.
  dropIndex?: number
}

const KanbanColumn: React.FC<KanbanColumnProps> = memo(({ stage, leads, onEdit, onClick, onGenerateSale, generatingSaleId, resolveBrokerName, onAcceptLead, currentUserId, acceptingLeadId, onRejectLead, rejectingLeadId, onRenameStage, onDeleteStage, onMoveStage, canMoveLeft, canMoveRight, canManageStages, onExport, onEditTags, availableTags, onQuickTagsChange, availableBusinessStatuses, onQuickBusinessStatusChange, businessStatusUpdatingLeadId, isAdmin, headerExtra, responseFilter, onResponseFilterChange, onMarkResponse, onReactivateResponse, onAbandonLead, onDeleteLead, responseUpdatingLeadId, expiredLeads = [], expiredLeadCount = 0, showExpiredFilter = false, expiredLoading = false, expiredPage = 1, onExpiredPageChange, lockedLeads = [], lockedLeadCount = 0, lockedLoading = false, lockedPage = 1, onLockedPageChange, onRegisterVisibleLeads, dropIndex }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
    data: { type: 'column' },
  })
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const performancePolicy = getPerformancePolicy(stage)
  const [menuOpen, setMenuOpen] = useState(false)
  const [sortOption, setSortOption] = useState<SortOption | undefined>()
  const [visibleLeadLimit, setVisibleLeadLimit] = useState(performancePolicy.pageSize)
  const [showMoreButton, setShowMoreButton] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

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

  // Keep the sortable registry bounded for large columns. Cards beyond the
  // page remain available through the explicit control below.
  useEffect(() => {
    setVisibleLeadLimit(performancePolicy.pageSize)
    setShowMoreButton(false)
  }, [performancePolicy.pageSize, stage.id, sortOption, responseFilter])

  const visibleLeads = sortedLeads.length > performancePolicy.pageSize
    ? sortedLeads.slice(0, visibleLeadLimit)
    : sortedLeads
  const hasMoreLeads = visibleLeads.length < sortedLeads.length

  // Positional drops only make sense while the column shows the board order;
  // under a custom sort option the card positions are visual-only.
  const positionable = !sortOption

  useEffect(() => {
    onRegisterVisibleLeads?.(stage.id, visibleLeads)
  }, [onRegisterVisibleLeads, stage.id, visibleLeads])
  const virtualizer = useVirtualizer({
    count: performancePolicy.virtualized ? visibleLeads.length : 0,
    getScrollElement: () => contentRef.current,
    estimateSize: () => 180,
    overscan: performancePolicy.overscan,
    getItemKey: (index) => visibleLeads[index]?.id ?? index,
  })
  const virtualItems = performancePolicy.virtualized ? virtualizer.getVirtualItems() : []
  const setContentRef = (node: HTMLDivElement | null) => {
    contentRef.current = node
    setNodeRef(node)
  }

  const handleContentScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const element = event.currentTarget
    const reachedBottom =
      element.scrollTop > 0 &&
      element.scrollTop + element.clientHeight >= element.scrollHeight - 24
    setShowMoreButton((current) => current === reachedBottom ? current : reachedBottom)
  }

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
    if (key === 'move-left') onMoveStage?.(stage, -1)
    if (key === 'move-right') onMoveStage?.(stage, 1)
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
            onChange={(value) => onResponseFilterChange(stage.id, value)}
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
        ref={setContentRef}
        style={contentStyle}
        onScroll={handleContentScroll}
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
          <>
            {performancePolicy.virtualized ? (
              <div style={{ height: virtualizer.getTotalSize(), position: 'relative', width: '100%' }}>
                {virtualItems.map((virtualItem) => {
                  const lead = visibleLeads[virtualItem.index]
                  if (!lead) return null
                  return (
                    <div
                      key={lead.id}
                      ref={virtualizer.measureElement}
                      data-index={virtualItem.index}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualItem.start}px)`,
                        paddingBottom: 4,
                      }}
                    >
                      <LeadCard
                        boardIndex={virtualItem.index}
                        positionable={positionable}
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
                    </div>
                  )
                })}
                {positionable && dropIndex != null && (() => {
                  const boundary = virtualItems.find((item) => item.index === dropIndex)
                  const markerTop = boundary
                    ? boundary.start - 2
                    : dropIndex >= visibleLeads.length
                      ? virtualizer.getTotalSize() - 2
                      : undefined
                  if (markerTop == null) return null
                  return (
                    <div
                      style={{
                        position: 'absolute',
                        top: markerTop,
                        left: 0,
                        width: '100%',
                        height: 3,
                        borderRadius: 2,
                        background: token.colorPrimary,
                        pointerEvents: 'none',
                      }}
                    />
                  )
                })()}
              </div>
            ) : visibleLeads.map((lead, index) => (
              <React.Fragment key={lead.id}>
                {positionable && dropIndex === index && (
                  <div
                    style={{
                      height: 3,
                      borderRadius: 2,
                      background: token.colorPrimary,
                      marginBottom: 12,
                      pointerEvents: 'none',
                    }}
                  />
                )}
                <LeadCard
                boardIndex={index}
                positionable={positionable}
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
              </React.Fragment>
            ))}
            {positionable && dropIndex === visibleLeads.length && (
              <div
                style={{
                  height: 3,
                  borderRadius: 2,
                  background: token.colorPrimary,
                  marginBottom: 12,
                  pointerEvents: 'none',
                }}
              />
            )}
            {hasMoreLeads && showMoreButton && (
              <Button
                type="text"
                size="small"
                onClick={() => setVisibleLeadLimit((current) => current + performancePolicy.pageSize)}
                style={{ marginTop: 4, color: token.colorPrimary }}
              >
                Mostrar mais ({sortedLeads.length - visibleLeads.length})
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
})

KanbanColumn.displayName = 'KanbanColumn'

export default KanbanColumn
