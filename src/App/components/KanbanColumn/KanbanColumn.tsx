import React, { memo } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { theme } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { Lead, LeadStatus, LEAD_STATUS_LABELS, LEAD_STATUS_COLORS } from '../../../types/lead'
import LeadCard from '../LeadCard/LeadCard'

interface KanbanColumnProps {
  status: LeadStatus
  leads: Lead[]
  onEdit: (lead: Lead) => void
  onConvert: (lead: Lead) => void
  onViewDetails: (lead: Lead) => void
  canConvert: (lead: Lead) => boolean
  onClick?: (lead: Lead) => void
  onGenerateSale?: (lead: Lead) => void
  generatingSaleId?: string | null
  resolveBrokerName?: (lead: Lead) => string | undefined
  onAcceptLead?: (lead: Lead) => void
  currentUserId?: string
  acceptingLeadId?: string | null
  onRejectLead?: (lead: Lead) => void
  rejectingLeadId?: string | null
}

const KanbanColumn: React.FC<KanbanColumnProps> = memo(({ status, leads, onEdit, onConvert, onViewDetails, canConvert, onClick, onGenerateSale, generatingSaleId, resolveBrokerName, onAcceptLead, currentUserId, acceptingLeadId, onRejectLead, rejectingLeadId }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  })
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'

  const statusLabel = LEAD_STATUS_LABELS[status]
  const statusColor = LEAD_STATUS_COLORS[status]
  const leadCount = leads.length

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
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const headerLeftStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  }

  const statusDotStyle: React.CSSProperties = {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: statusColor,
    boxShadow: `0 0 12px ${statusColor}40`,
  }

  const titleStyle: React.CSSProperties = {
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
        <div style={countBadgeStyle}>
          {leadCount}
        </div>
      </div>

      <div
        ref={setNodeRef}
        style={contentStyle}
      >
        <SortableContext items={leads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
          {leads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onEdit={onEdit}
              onConvert={onConvert}
              onViewDetails={onViewDetails}
              canConvert={canConvert(lead)}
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
            />
          ))}
        </SortableContext>
      </div>
    </div>
  )
})

KanbanColumn.displayName = 'KanbanColumn'

export default KanbanColumn
