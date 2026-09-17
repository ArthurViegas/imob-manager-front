import React, { memo, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { theme, Dropdown, type MenuProps } from 'antd'
import { DotsThreeVertical, PencilSimple, Trash, ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { Lead, LeadStatus } from '../../../types/lead'
import { PipelineStage } from '../../../types/pipelineStage'
import { stageFunctionMenuItems } from '../../../utils/pipelineStageMenu'
import LeadCard from '../LeadCard/LeadCard'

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
  onEditTags?: (lead: Lead) => void
  isAdmin?: boolean
  // Optional control rendered between the column header and the card list
  // (e.g. the internal filter of the LEAD_VISIT column)
  headerExtra?: React.ReactNode
}

const KanbanColumn: React.FC<KanbanColumnProps> = memo(({ stage, leads, onEdit, onClick, onGenerateSale, generatingSaleId, resolveBrokerName, onAcceptLead, currentUserId, acceptingLeadId, onRejectLead, rejectingLeadId, onRenameStage, onDeleteStage, onMoveStageLeft, onMoveStageRight, canMoveLeft, canMoveRight, canManageStages, onEditTags, isAdmin, headerExtra }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
  })
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [menuOpen, setMenuOpen] = useState(false)

  const statusLabel = stage.name.toUpperCase()
  const statusColor = stage.color
  const leadCount = leads.length

  const menuItems: MenuProps['items'] = [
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

  const handleMenuClick: MenuProps['onClick'] = ({ key, domEvent }) => {
    domEvent.stopPropagation()
    setMenuOpen(false)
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

  const menuButtonStyle: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    color: token.colorTextSecondary,
    cursor: 'pointer',
    padding: '4px',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={countBadgeStyle}>
            {leadCount}
          </div>
          {canManageStages && (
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
                <DotsThreeVertical size={18} weight="bold" />
              </button>
            </Dropdown>
          )}
        </div>
      </div>

      {headerExtra && (
        <div style={{ marginBottom: '12px' }}>
          {headerExtra}
        </div>
      )}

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
            />
          ))}
        </SortableContext>
      </div>
    </div>
  )
})

KanbanColumn.displayName = 'KanbanColumn'

export default KanbanColumn
