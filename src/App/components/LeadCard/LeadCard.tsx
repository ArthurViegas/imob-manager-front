import React, { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { DotsThree, Phone, Envelope, Calendar, User } from '@phosphor-icons/react'
import { Dropdown, Menu } from 'antd'
import { Lead, LeadStatus, LeadSource, LEAD_SOURCE_LABELS } from '../../../types/lead'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/pt-br'

dayjs.extend(relativeTime)
dayjs.locale('pt-br')

interface LeadCardProps {
  lead: Lead
  onEdit: (lead: Lead) => void
  onConvert: (lead: Lead) => void
  onViewDetails: (lead: Lead) => void
  canConvert: boolean
  onClick?: (lead: Lead) => void
}

const LeadCard: React.FC<LeadCardProps> = memo(({ lead, onEdit, onConvert, onViewDetails, canConvert, onClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id })

  const dndStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const getRelativeTime = (dateString: string) => {
    return dayjs(dateString).fromNow()
  }

  const menuItems = [
    {
      key: 'view',
      label: 'Ver Detalhes',
      onClick: () => onViewDetails(lead),
    },
    {
      key: 'edit',
      label: 'Editar',
      onClick: () => onEdit(lead),
    },
    ...(canConvert
      ? [
          {
            key: 'convert',
            label: 'Converter para Cliente',
            onClick: () => onConvert(lead),
          },
        ]
      : []),
  ]

  const cardStyle: React.CSSProperties = {
    ...dndStyle,
    background: 'var(--app-surface)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    cursor: 'grab',
    transition: 'all 0.2s ease',
  }

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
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
    color: 'rgba(255, 255, 255, 0.5)',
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
    gap: '8px',
  }

  const infoRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: 'rgba(255, 255, 255, 0.7)',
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
    gap: '8px',
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.5)',
  }

  const timeRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.4)',
    marginTop: '4px',
  }

  const emailTextStyle: React.CSSProperties = {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }

  return (
    <div
      ref={setNodeRef}
      style={cardStyle}
      {...attributes}
      {...listeners}
      onClick={() => onClick?.(lead)}
      className="lead-card"
    >
      <div style={headerStyle}>
        <h3 style={titleStyle}>
          {lead.name}
        </h3>
        <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
          <button
            style={buttonStyle}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <DotsThree size={18} weight="regular" />
          </button>
        </Dropdown>
      </div>

      <div style={contentStyle}>
        {lead.phoneNumber && (
          <div style={infoRowStyle}>
            <Phone size={14} weight="regular" />
            <span>{lead.phoneNumber}</span>
          </div>
        )}

        {lead.email && (
          <div style={infoRowStyle}>
            <Envelope size={14} weight="regular" />
            <span style={emailTextStyle}>
              {lead.email}
            </span>
          </div>
        )}

        <div style={{ ...metaRowStyle, marginTop: '4px' }}>
          <span style={sourceBadgeStyle}>
            {LEAD_SOURCE_LABELS[lead.source]}
          </span>
        </div>

        {lead.assignedBrokerId && (
          <div style={metaRowStyle}>
            <User size={14} weight="regular" />
            <span>Corretor: {lead.assignedBrokerId}</span>
          </div>
        )}

        <div style={timeRowStyle}>
          <Calendar size={14} weight="regular" />
          <span>Criado {getRelativeTime(lead.createdAt)}</span>
        </div>
      </div>
    </div>
  )
})

LeadCard.displayName = 'LeadCard'

export default LeadCard
