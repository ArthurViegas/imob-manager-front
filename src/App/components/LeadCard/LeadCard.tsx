import React, { memo, useEffect, useMemo, useState } from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { Phone, Envelope, Calendar, User, Lock, Check, X, Tag as TagIcon, Copy, DotsThreeVertical } from '@phosphor-icons/react'
import { Lead, LeadSource, LeadStatus, getLeadSourceLabel, isDirectBrokerLead } from '../../../types/lead'
import { Dropdown, Spin, theme } from 'antd'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/pt-br'
import LeadAcceptanceCountdown from '../LeadCountdown/LeadAcceptanceCountdown'
import { formatPhoneNumber, toTitleCase } from '../../common/helpers'
import { DISTRIBUTION_METHOD_LABELS } from '../../../types/leadAttribution'
import { REQUIRED_STAGE_CODES } from '../../../constants/pipelineConstants'
import { getLeadOriginLabel } from '../../../constants/leadConstants'
import LeadTagsDisplay from '../LeadTags/LeadTagsDisplay'
import LeadTagsQuickMenu from '../LeadTags/LeadTagsQuickMenu'
import type { Tag } from '../../../types/tag'
import type { LeadBusinessStatus } from '../../../types/leadBusinessStatus'
import LeadBusinessStatusQuickMenu from '../LeadBusinessStatus/LeadBusinessStatusQuickMenu'
import { useBreakpoint } from '../../../hooks/useBreakpoint'

dayjs.extend(relativeTime)
dayjs.locale('pt-br')

interface LeadCardProps {
  lead: Lead
  onEdit: (lead: Lead) => void
  onClick?: (lead: Lead) => void
  onGenerateSale?: (lead: Lead) => void
  generatingSaleId?: string | null
  brokerName?: string
  onAcceptLead?: (lead: Lead) => void
  showAcceptanceActions?: boolean
  canAcceptLead?: boolean
  isAcceptingLead?: boolean
  onRejectLead?: (lead: Lead) => void
  canRejectLead?: boolean
  isRejectingLead?: boolean
  isAwaitingAcceptance?: boolean
  onEditTags?: (lead: Lead) => void
  availableTags?: Tag[]
  onQuickTagsChange?: (lead: Lead, tagIds: string[]) => void
  availableBusinessStatuses?: LeadBusinessStatus[]
  onQuickBusinessStatusChange?: (lead: Lead, businessStatusId: string) => Promise<void> | void
  businessStatusUpdating?: boolean
  onMarkResponse?: (lead: Lead) => void
  onReactivateResponse?: (lead: Lead) => void
  onAbandonLead?: (lead: Lead) => void
  onDeleteLead?: (lead: Lead) => void
  canDeleteLead?: boolean
  responseUpdating?: boolean
  // Board position metadata: index inside the column's displayed list and
  // whether manual reordering applies (columns under a custom sort option or
  // auxiliary lists are not positionable). The DragOverlay copy disables dnd.
  boardIndex?: number
  positionable?: boolean
  dndEnabled?: boolean
}

const LeadCard: React.FC<LeadCardProps> = memo(({ lead, onEdit, onClick, onGenerateSale, generatingSaleId, brokerName, onAcceptLead, showAcceptanceActions = false, canAcceptLead = false, isAcceptingLead = false, onRejectLead, canRejectLead = false, isRejectingLead = false, isAwaitingAcceptance = false, onEditTags, availableTags = [], onQuickTagsChange, availableBusinessStatuses = [], onQuickBusinessStatusChange, businessStatusUpdating = false, onMarkResponse, onReactivateResponse, onAbandonLead, onDeleteLead, canDeleteLead = false, responseUpdating = false, boardIndex = -1, positionable = false, dndEnabled = true }) => {
  const { token } = theme.useToken()
  const { isMobile } = useBreakpoint()
  const ui = useUiFeedback()
  const contactRestricted = lead.contactInfoRestricted === true
  const canCopyContact = !contactRestricted

  const handleCopyContact = async (e: React.MouseEvent) => {
    e.stopPropagation()
    const lines = [
      lead.name,
      lead.phoneNumber ? formatPhoneNumber(lead.phoneNumber) : null,
      lead.email ?? null,
    ].filter(Boolean).join('\n')
    try {
      await navigator.clipboard.writeText(lines)
      ui.success('Dados do lead copiados')
    } catch {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = lines
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        ui.success('Dados do lead copiados')
      } catch {
        ui.error('Não foi possível copiar')
      }
    }
  }
  const {
    attributes,
    listeners,
    setNodeRef: setDraggableRef,
    isDragging,
  } = useDraggable({ id: lead.id, disabled: !dndEnabled || lead.saleId !== null || isAwaitingAcceptance })

  // Cards double as drop targets so the parent can resolve the insertion index
  // between neighbors when reordering is enabled for the column.
  const { setNodeRef: setDroppableRef } = useDroppable({
    id: lead.id,
    disabled: !dndEnabled || !positionable,
    data: {
      type: 'card',
      stageId: lead.pipelineStageId,
      index: boardIndex,
    },
  })

  const setCardRef = (node: HTMLDivElement | null) => {
    setDraggableRef(node)
    setDroppableRef(node)
  }

  // Do not apply the transform to the original card: the DragOverlay already
  // renders the moving copy. Keeping the origin in place preserves the visual
  // projection of where the lead will remain until the drop succeeds.
  const dndStyle = {
    opacity: isDragging ? 0.35 : 1,
    boxShadow: isDragging ? 'none' : undefined,
  }

  const getRelativeTime = (dateString: string) => {
    return dayjs(dateString).fromNow()
  }

  const isConverted = lead.status === LeadStatus.InSalesProcess || lead.saleId !== null
  const currentStageCode = lead.pipelineStage?.requiredStageType?.code
  const responseStatusLabel = (
    currentStageCode === REQUIRED_STAGE_CODES.LeadAccepted ||
    currentStageCode === REQUIRED_STAGE_CODES.LeadEntry ||
    currentStageCode === REQUIRED_STAGE_CODES.LeadNoResponse
  )
    ? 'Sem resposta'
    : 'Parou de responder'
  const responseActionAllowed =
    currentStageCode !== REQUIRED_STAGE_CODES.LeadEntry &&
    currentStageCode !== REQUIRED_STAGE_CODES.LeadNoResponse &&
    (lead.status !== LeadStatus.AwaitingAcceptance || Boolean(lead.acceptedAt))
  const canAbandonLead =
    currentStageCode === REQUIRED_STAGE_CODES.LeadAccepted && !lead.saleId
  const showDeleteAction = canDeleteLead && Boolean(onDeleteLead)
  // Check if lead is in the COMPANY_SIGNED stage using the semantic flag from the backend
  const canGenerateSale = lead.pipelineStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.CompanySigned && !lead.saleId
  const isGeneratingSale = generatingSaleId === lead.id
  const resolvedBrokerName = brokerName ?? lead.assignedBrokerName ?? undefined
  const hasAssignedBroker = Boolean(lead.assignedBrokerId)
  const brokerDisplayName = resolvedBrokerName ?? 'Corretor atribuído'
  // New leads carry the distribution method; pre-taxonomy leads only have
  // leadRouletteName, which still identifies a roulette distribution.
  const isRouletteDistribution = lead.currentDistributionMethod === 'ROULETTE'
    || (!lead.currentDistributionMethod && Boolean(lead.leadRouletteName))
  const distributionBadge = isRouletteDistribution
    ? `🎡 ${lead.leadRouletteName ?? 'Roleta'}`
    : lead.currentDistributionMethod && lead.currentDistributionMethod !== 'NONE'
      ? DISTRIBUTION_METHOD_LABELS[lead.currentDistributionMethod] ?? lead.currentDistributionMethod
      : null

  const [acceptHovered, setAcceptHovered] = useState(false)
  const [rejectHovered, setRejectHovered] = useState(false)
  const [copyHovered, setCopyHovered] = useState(false)

  const acceptButtonDisabled = !canAcceptLead || !onAcceptLead || isAcceptingLead
  const rejectButtonDisabled = !canRejectLead || !onRejectLead || isRejectingLead

  useEffect(() => {
    if (acceptButtonDisabled && acceptHovered) {
      setAcceptHovered(false)
    }
  }, [acceptButtonDisabled, acceptHovered])

  useEffect(() => {
    if (rejectButtonDisabled && rejectHovered) {
      setRejectHovered(false)
    }
  }, [rejectButtonDisabled, rejectHovered])

  const effectiveAcceptHover = !acceptButtonDisabled && acceptHovered
  const effectiveRejectHover = !rejectButtonDisabled && rejectHovered

  const shouldShowCountdown = useMemo(() => {
    return lead.status === LeadStatus.AwaitingAcceptance && Boolean(lead.expiresAt)
  }, [lead.status, lead.expiresAt])

  const [countdownExpired, setCountdownExpired] = useState(() => {
    if (!shouldShowCountdown || !lead.expiresAt) return false
    return dayjs(lead.expiresAt).valueOf() <= Date.now()
  })

  const cardStyle: React.CSSProperties = {
    ...dndStyle,
    background: token.colorBgContainer,
    border: isConverted
      ? `1px solid ${token.colorPrimary}4D`
      : shouldShowCountdown && countdownExpired
        ? '1px solid rgba(248, 113, 113, 0.7)'
        : `1px solid ${token.colorBorderSecondary}`,
    borderRadius: '12px',
    padding: '10px 16px',
    marginBottom: '12px',
    cursor: isConverted ? 'default' : 'grab',
    transition: 'all 0.2s ease',
  }

  // The copy affordance lives outside the layout flow: an absolutely
  // positioned tab glued to the card's left edge, spanning the
  // name/phone/email rows. Collapsed it is only a thin marker; hovering the
  // contact block expands it to a clickable strip. Because it never takes
  // layout space, the expansion cannot shift the text.
  const contactSectionStyle: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    alignItems: 'stretch',
  }

  const copyStripStyle: React.CSSProperties = {
    position: 'absolute',
    left: -16,
    top: 0,
    bottom: 0,
    width: copyHovered ? 16 : 5,
    flexShrink: 0,
    border: 'none',
    borderRadius: '0 8px 8px 0',
    background: copyHovered ? 'rgba(255, 122, 24, 0.16)' : 'rgba(255, 122, 24, 0.45)',
    color: '#FF7A18',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    transition: 'width 0.2s ease, background 0.2s ease',
  }

  const contactDataStyle: React.CSSProperties = {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  }

  // Mobile has no hover to expand the edge tab, so it gets a conventional
  // ghost icon button on the right side of the contact block instead.
  const mobileCopyButtonStyle: React.CSSProperties = {
    alignSelf: 'center',
    flexShrink: 0,
    minWidth: 40,
    minHeight: 40,
    border: 'none',
    borderRadius: '8px',
    background: 'transparent',
    color: token.colorTextSecondary,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  const titleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '15px',
    fontWeight: 600,
    color: 'var(--app-base-text)',
    lineHeight: '1.4',
    flex: 1,
    paddingRight: '8px',
  }

  const buttonStyle: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    color: token.colorTextSecondary,
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  }

  const contentStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  }

  const infoRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: token.colorText,
  }

  const sourceBadgeStyle: React.CSSProperties = {
    background: 'rgba(255, 122, 24, 0.15)',
    color: '#FF7A18',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 500,
  }

  const metaRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: token.colorTextSecondary,
  }

  const brokerSectionStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    flexWrap: 'wrap',
  }

  const timeRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: token.colorTextSecondary,
  }

  // Inline SVGs align to the text baseline, which leaves extra space under
  // the glyph and makes the icon look glued to the bottom of the row.
  // display:block removes that strut so align-items:center truly centers it.
  const lineIconStyle: React.CSSProperties = {
    display: 'block',
    flexShrink: 0,
  }

  const emailTextStyle: React.CSSProperties = {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
    flex: 1,
  }

  const bottomRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    marginTop: '4px',
  }

  const timeInfoStyle: React.CSSProperties = {
    ...timeRowStyle,
    flex: 1,
    minWidth: 0,
  }

  const acceptanceActionsStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexShrink: 0,
  }

  const acceptanceIconButtonBaseStyle: React.CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: '12px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    transition: 'all 0.2s ease',
    boxShadow: '0 8px 18px rgba(0, 0, 0, 0.35)',
    backdropFilter: 'blur(6px)',
  }

  const acceptButtonStyle: React.CSSProperties = {
    ...acceptanceIconButtonBaseStyle,
    background: effectiveAcceptHover ? 'rgba(34, 197, 94, 0.18)' : 'rgba(34, 197, 94, 0.08)',
    border: '1px solid rgba(34, 197, 94, 0.25)',
    color: '#4ade80',
    boxShadow: effectiveAcceptHover ? '0 10px 24px rgba(34, 197, 94, 0.35)' : '0 6px 16px rgba(0, 0, 0, 0.35)',
    transform: effectiveAcceptHover ? 'scale(1.05)' : 'scale(1)',
    cursor: acceptButtonDisabled ? 'not-allowed' : 'pointer',
    opacity: acceptButtonDisabled ? 0.4 : 1,
  }

  const rejectButtonStyle: React.CSSProperties = {
    ...acceptanceIconButtonBaseStyle,
    background: effectiveRejectHover ? 'rgba(239, 68, 68, 0.18)' : 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.25)',
    color: '#f87171',
    boxShadow: effectiveRejectHover ? '0 10px 24px rgba(239, 68, 68, 0.28)' : '0 6px 16px rgba(0, 0, 0, 0.35)',
    transform: effectiveRejectHover ? 'scale(1.05)' : 'scale(1)',
    cursor: rejectButtonDisabled ? 'not-allowed' : 'pointer',
    opacity: rejectButtonDisabled ? 0.4 : 1,
  }

  const countdownWrapperStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'flex-end',
    flex: 1,
    minWidth: '90px',
  }

  return (
    <div
      ref={setCardRef}
      style={cardStyle}
      {...attributes}
      {...listeners}
      onClick={() => onClick?.(lead)}
      className="lead-card"
    >
      {(lead.tags && lead.tags.length > 0) || onEditTags || onMarkResponse || onReactivateResponse ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '10px',
          }}
        >
          {onQuickTagsChange ? (
            <LeadTagsQuickMenu
              tags={availableTags}
              selectedTagIds={lead.tags?.map((tag) => tag.id) ?? []}
              onChange={(tagIds) => onQuickTagsChange(lead, tagIds)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, width: '100%' }}>
                <TagIcon size={14} weight="regular" style={lineIconStyle} />
                <LeadTagsDisplay tags={lead.tags ?? []} />
              </div>
            </LeadTagsQuickMenu>
          ) : (
            <LeadTagsDisplay tags={lead.tags ?? []} />
          )}
          {onEditTags && !onQuickTagsChange && (
            <button
              type="button"
              style={{ ...buttonStyle, flexShrink: 0 }}
              onClick={(e) => {
                e.stopPropagation()
                onEditTags(lead)
              }}
              onMouseDown={(e) => e.stopPropagation()}
              aria-label="Editar tags"
              title="Editar tags"
            >
              <TagIcon size={16} weight="regular" />
            </button>
          )}
          {(onMarkResponse && responseActionAllowed
            || onReactivateResponse && (lead.responseStatus === 'STOPPED_RESPONDING' || lead.responseStatus === 'NO_RESPONSE')
            || canAbandonLead
            || showDeleteAction) && (
            <Dropdown
              trigger={['click']}
              placement="bottomRight"
              menu={{
                items: [
                  ...(lead.responseStatus === 'STOPPED_RESPONDING' || lead.responseStatus === 'NO_RESPONSE'
                    ? [{ key: 'reactivate', label: 'Reativar lead', disabled: responseUpdating }]
                    : [{ key: 'response', label: responseStatusLabel, disabled: responseUpdating }]),
                  ...(canAbandonLead
                    ? [{ type: 'divider' as const }, { key: 'abandon', label: 'Abandonar lead', danger: true }]
                    : []),
                  ...(showDeleteAction
                    ? [{ type: 'divider' as const }, { key: 'delete', label: 'Excluir lead', danger: true }]
                    : []),
                ],
                onClick: (info) => {
                  info.domEvent.stopPropagation()
                  if (info.key === 'reactivate') {
                    onReactivateResponse?.(lead)
                  } else if (info.key === 'abandon') {
                    onAbandonLead?.(lead)
                  } else if (info.key === 'delete') {
                    onDeleteLead?.(lead)
                  } else {
                    onMarkResponse?.(lead)
                  }
                },
              }}
          >
            <button
              type="button"
              style={{ ...buttonStyle, minWidth: 28, minHeight: 28, flexShrink: 0, padding: '2px' }}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              aria-label="Ações de resposta do lead"
              title="Ações de resposta do lead"
            >
              <DotsThreeVertical size={18} weight="bold" />
            </button>
          </Dropdown>
          )}
        </div>
      ) : null}

      {onQuickBusinessStatusChange && lead.sentToAnalysisAt && (
        <div
          style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <LeadBusinessStatusQuickMenu
            statuses={availableBusinessStatuses}
            selectedStatusId={lead.businessStatus?.id}
            onChange={(statusId) => onQuickBusinessStatusChange(lead, statusId)}
            saving={businessStatusUpdating}
          />
        </div>
      )}

      <div style={contentStyle}>
        <div
          style={contactSectionStyle}
          onMouseEnter={() => setCopyHovered(true)}
          onMouseLeave={() => setCopyHovered(false)}
        >
          {canCopyContact && !isMobile && (
            <button
              type="button"
              style={copyStripStyle}
              onClick={handleCopyContact}
              onMouseDown={(e) => e.stopPropagation()}
              aria-label="Copiar nome, telefone e e-mail do lead"
              title="Copiar dados do lead"
            >
              <Copy
                size={12}
                weight="bold"
                style={{ opacity: copyHovered ? 1 : 0, transition: 'opacity 0.15s ease' }}
              />
            </button>
          )}
          <div style={contactDataStyle}>
            <div style={{ ...infoRowStyle, gap: '8px' }}>
              <User size={14} weight="regular" aria-hidden="true" style={lineIconStyle} />
              <h3 style={titleStyle}>
                {lead.name}
              </h3>
            </div>
            {contactRestricted ? (
              <div style={{ ...infoRowStyle, color: token.colorTextSecondary }}>
                <Lock size={14} weight="regular" style={lineIconStyle} />
                <span style={{ fontSize: '12px', fontStyle: 'italic' }}>Dados de contato liberados após aceite</span>
              </div>
            ) : (
              <>
                <div
                  style={infoRowStyle}
                  aria-label={!lead.phoneNumber ? 'Telefone não informado' : undefined}
                >
                  <Phone size={14} weight="regular" aria-hidden="true" style={lineIconStyle} />
                  <span>{lead.phoneNumber ? formatPhoneNumber(lead.phoneNumber) : ''}</span>
                </div>
                <div
                  style={infoRowStyle}
                  aria-label={!lead.email ? 'E-mail não informado' : undefined}
                >
                  <Envelope size={14} weight="regular" aria-hidden="true" style={lineIconStyle} />
                  <span style={emailTextStyle}>{lead.email ?? ''}</span>
                </div>
              </>
            )}
          </div>
          {canCopyContact && isMobile && (
            <button
              type="button"
              style={mobileCopyButtonStyle}
              onClick={handleCopyContact}
              onMouseDown={(e) => e.stopPropagation()}
              aria-label="Copiar nome, telefone e e-mail do lead"
              title="Copiar dados do lead"
            >
              <Copy size={18} weight="regular" />
            </button>
          )}
        </div>

        <div style={{ ...metaRowStyle, marginTop: '4px', gap: '6px', flexWrap: 'wrap' }}>
          <span style={sourceBadgeStyle}>
            {(lead.attributionSource && toTitleCase(lead.attributionSource)) ?? getLeadOriginLabel(lead.leadOrigin) ?? getLeadSourceLabel(lead)}
          </span>
          {distributionBadge && (
            <span
              style={{
                background: 'rgba(255, 122, 24, 0.2)',
                color: '#FF7A18',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 500,
              }}
              title="Como o lead foi distribuído"
            >
              {distributionBadge}
            </span>
          )}
        </div>

        <div style={brokerSectionStyle}>
          <div style={metaRowStyle}>
            <User size={14} weight="regular" style={lineIconStyle} />
            <span>{hasAssignedBroker ? brokerDisplayName : 'Sem corretor'}</span>
          </div>
          {shouldShowCountdown && lead.expiresAt && (
            <div style={countdownWrapperStyle}>
              <LeadAcceptanceCountdown
                expiresAt={lead.expiresAt}
                timerStartsAt={lead.acceptanceTimerStartsAt}
                onExpiredChange={setCountdownExpired}
              />
            </div>
          )}
        </div>

        {lead.saleId && (
          <div style={{ ...metaRowStyle, marginTop: '8px', color: 'rgba(82, 196, 26, 0.8)' }}>
            <Lock size={14} weight="regular" style={lineIconStyle} />
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: 'rgba(82, 196, 26, 0.8)',
                cursor: 'pointer',
                padding: 0,
                fontSize: '11px',
                fontWeight: 500,
                textDecoration: 'underline',
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                window.open('/vendas/kanban', '_blank')
              }}
            >
              Venda Gerada
            </button>
          </div>
        )}

        {lead.autoMatchNote && (
          <div style={{ ...metaRowStyle, marginTop: '8px', color: token.colorTextSecondary }}>
            {lead.autoMatchNote}
          </div>
        )}

        {canGenerateSale && (
          <div style={{ marginTop: '8px' }}>
            <button
              type="button"
              style={{
                width: '100%',
                padding: '8px 12px',
                background: 'linear-gradient(120deg, #52c41a, #389e0d)',
                border: 'none',
                borderRadius: '8px',
                color: 'white',
                fontSize: '12px',
                fontWeight: 600,
                cursor: isGeneratingSale ? 'not-allowed' : 'pointer',
                opacity: isGeneratingSale ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
              }}
              disabled={isGeneratingSale}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                if (isGeneratingSale) return
                onGenerateSale?.(lead)
              }}
            >
              {isGeneratingSale ? (
                <Spin size="small" style={{ color: 'white' }} />
              ) : (
                <>
                  <span>🏠</span>
                  <span>GERAR VENDA</span>
                </>
              )}
            </button>
          </div>
        )}

        <div style={bottomRowStyle}>
          <div style={timeInfoStyle}>
            <Calendar size={14} weight="regular" style={lineIconStyle} />
            <span>Recebido {getRelativeTime(lead.receivedAt ?? lead.createdAt)}</span>
          </div>

          {showAcceptanceActions && (
            <div style={acceptanceActionsStyle}>
              <div
                onMouseEnter={() => !rejectButtonDisabled && setRejectHovered(true)}
                onMouseLeave={() => setRejectHovered(false)}
                style={{ display: 'inline-flex' }}
              >
                <button
                  type="button"
                  style={rejectButtonStyle}
                  disabled={rejectButtonDisabled}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (rejectButtonDisabled) return
                    onRejectLead?.(lead)
                  }}
                  title={
                    isDirectBrokerLead(lead)
                      ? 'Leads da sua própria integração não podem ser recusados'
                      : rejectButtonDisabled ? 'Somente o corretor responsável pode recusar este lead' : 'Recusar Lead'
                  }
                  aria-busy={isRejectingLead}
                >
                  {isRejectingLead ? <Spin size="small" style={{ color: '#f87171' }} /> : <X size={16} weight="bold" />}
                </button>
              </div>

              <button
                type="button"
                style={acceptButtonStyle}
                disabled={acceptButtonDisabled}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation()
                  if (acceptButtonDisabled) return
                  onAcceptLead?.(lead)
                }}
                onMouseEnter={() => !acceptButtonDisabled && setAcceptHovered(true)}
                onMouseLeave={() => setAcceptHovered(false)}
                title={acceptButtonDisabled ? 'Somente o corretor responsável pode aceitar este lead' : 'Aceitar Lead'}
                aria-busy={isAcceptingLead}
              >
                {isAcceptingLead ? <Spin size="small" style={{ color: '#4ade80' }} /> : <Check size={16} weight="bold" />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

LeadCard.displayName = 'LeadCard'

export default LeadCard
