import React, { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, User, Building, CheckCircle, DotsThreeVertical, Tag as TagIcon } from '@phosphor-icons/react'
import { Sale } from '../../../types/sale'
import type { Tag } from '../../../types/tag'
import LeadTagsQuickMenu from '../LeadTags/LeadTagsQuickMenu'
import LeadTagsDisplay from '../LeadTags/LeadTagsDisplay'
import { isStageNamed, SALE_STAGE_ASSINADO_CAIXA, SALE_STAGE_CONCLUIDO } from '../../../utils/pipelineStageHelpers'
import { Dropdown, Spin, theme } from 'antd'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/pt-br'

dayjs.extend(relativeTime)
dayjs.locale('pt-br')

interface SaleCardProps {
  sale: Sale
  onClick: (sale: Sale) => void
  disabled?: boolean
  onGenerateCommission?: (sale: Sale) => void
  generatingCommissionId?: string | null
  onDeleteSale?: (sale: Sale) => void
  canDeleteSale?: boolean
  availableTags?: Tag[]
  onQuickTagsChange?: (sale: Sale, tagIds: string[]) => void
}

const SaleCard: React.FC<SaleCardProps> = memo(({ sale, onClick, disabled = false, onGenerateCommission, generatingCommissionId, onDeleteSale, canDeleteSale = false, availableTags = [], onQuickTagsChange }) => {
  const { token } = theme.useToken()
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sale.id, disabled })

  const dndStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const getRelativeTime = (dateString: string) => {
    return dayjs(dateString).fromNow()
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  // Determine stage by name rather than `order`, since admins can freely
  // reorder/insert pipeline columns, which would otherwise shift the
  // numeric order away from these mandatory stages.
  const isCompleted = isStageNamed(sale.pipelineStage, SALE_STAGE_CONCLUIDO)
  const canGenerateCommission = isStageNamed(sale.pipelineStage, SALE_STAGE_ASSINADO_CAIXA) && !sale.hasCommission
  const isGeneratingCommission = generatingCommissionId === sale.id

  const cardStyle: React.CSSProperties = {
    ...dndStyle,
    background: token.colorBgContainer,
    border: isCompleted
      ? '1px solid rgba(82, 196, 26, 0.3)'
      : `1px solid ${token.colorBorderSecondary}`,
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    cursor: disabled ? 'default' : 'grab',
    transition: 'all 0.2s ease',
  }

  const showDeleteAction = canDeleteSale && Boolean(onDeleteSale)

  const headerStyle: React.CSSProperties = {
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '8px',
  }

  const titleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '15px',
    fontWeight: 600,
    color: 'var(--app-base-text)',
    lineHeight: '1.4',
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
    color: token.colorText,
  }

  const timeRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: token.colorTextSecondary,
    marginTop: '4px',
  }

  const badgesStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: `1px solid ${token.colorBorderSecondary}`,
  }

  const badgeStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: '#52c41a',
    fontWeight: 500,
  }

  return (
    <div
      ref={setNodeRef}
      style={cardStyle}
      {...attributes}
      {...listeners}
      onClick={() => onClick(sale)}
      className="sale-card"
    >
      <div style={headerStyle}>
        <h3 style={titleStyle}>
          {sale.leadName ?? sale.customerName ?? 'Cliente não informado'}
        </h3>
        {showDeleteAction && (
          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: [
                { key: 'delete', label: 'Excluir venda', danger: true },
              ],
              onClick: (info) => {
                info.domEvent.stopPropagation()
                if (info.key === 'delete') {
                  onDeleteSale?.(sale)
                }
              },
            }}
          >
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: token.colorTextSecondary,
                padding: '2px',
                flexShrink: 0,
              }}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              aria-label="Ações da venda"
              title="Ações da venda"
            >
              <DotsThreeVertical size={18} weight="bold" />
            </button>
          </Dropdown>
        )}
      </div>

      <div style={contentStyle}>
        <div style={infoRowStyle}>
          <Building size={14} weight="regular" />
          <span>{sale.propertyName ?? 'Avulso'}</span>
        </div>

        {sale.companyName && (
          <div style={{ ...infoRowStyle, fontSize: '12px', color: token.colorTextSecondary }}>
            <span>🏢</span>
            <span>{sale.companyName}</span>
          </div>
        )}

        <div style={infoRowStyle}>
          <span>💰</span>
          <span>{formatCurrency(sale.saleValue)}</span>
        </div>

        {sale.brokerName && (
          <div style={infoRowStyle}>
            <User size={14} weight="regular" />
            <span>{sale.brokerName}</span>
          </div>
        )}

        {(sale.tags && sale.tags.length > 0) || onQuickTagsChange ? (
          <div style={{ ...infoRowStyle, minHeight: '22px' }}>
            {onQuickTagsChange ? (
              <LeadTagsQuickMenu
                tags={availableTags}
                selectedTagIds={sale.tags?.map((tag) => tag.id) ?? []}
                onChange={(tagIds) => onQuickTagsChange(sale, tagIds)}
                title="Tags da venda"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, width: '100%' }}>
                  <TagIcon size={14} weight="regular" style={{ color: token.colorTextSecondary, flexShrink: 0 }} />
                  <LeadTagsDisplay tags={sale.tags ?? []} />
                </div>
              </LeadTagsQuickMenu>
            ) : (
              <>
                <TagIcon size={14} weight="regular" style={{ color: token.colorTextSecondary }} />
                <LeadTagsDisplay tags={sale.tags ?? []} />
              </>
            )}
          </div>
        ) : null}

        <div style={timeRowStyle}>
          <Calendar size={14} weight="regular" />
          <span>Criada {getRelativeTime(sale.createdAt)}</span>
        </div>

        {canGenerateCommission && (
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
                cursor: isGeneratingCommission ? 'not-allowed' : 'pointer',
                opacity: isGeneratingCommission ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
              }}
              disabled={isGeneratingCommission}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                if (isGeneratingCommission) return
                onGenerateCommission?.(sale)
              }}
            >
              {isGeneratingCommission ? (
                <Spin size="small" style={{ color: 'white' }} />
              ) : (
                <>
                  <span>💰</span>
                  <span>GERAR COMISSÃO</span>
                </>
              )}
            </button>
          </div>
        )}

        {isCompleted && (
          <div style={badgesStyle}>
            <div style={badgeStyle}>
              <CheckCircle size={14} weight="fill" />
              <span>✓ Comissão Gerada</span>
            </div>
            <div style={badgeStyle}>
              <CheckCircle size={14} weight="fill" />
              <span>✓ Venda Encerrada</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
})

SaleCard.displayName = 'SaleCard'

export default SaleCard
