import React, { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, User, Building, DotsThreeVertical, Tag as TagIcon } from '@phosphor-icons/react'
import { Sale } from '../../../types/sale'
import type { Tag } from '../../../types/tag'
import LeadTagsQuickMenu from '../LeadTags/LeadTagsQuickMenu'
import LeadTagsDisplay from '../LeadTags/LeadTagsDisplay'
import { Dropdown, theme } from 'antd'
import { formatPersonName } from '../../common/helpers'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/pt-br'

dayjs.extend(relativeTime)
dayjs.locale('pt-br')

interface SaleCardProps {
  sale: Sale
  onClick: (sale: Sale) => void
  disabled?: boolean
  onDeleteSale?: (sale: Sale) => void
  canDeleteSale?: boolean
  availableTags?: Tag[]
  onQuickTagsChange?: (sale: Sale, tagIds: string[]) => void
}

const SaleCard: React.FC<SaleCardProps> = memo(({ sale, onClick, disabled = false, onDeleteSale, canDeleteSale = false, availableTags = [], onQuickTagsChange }) => {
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

  const cardStyle: React.CSSProperties = {
    ...dndStyle,
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: '12px',
    padding: '10px 16px',
    marginBottom: '12px',
    cursor: disabled ? 'default' : 'grab',
    transition: 'all 0.2s ease',
  }

  const showDeleteAction = canDeleteSale && Boolean(onDeleteSale)

  const headerStyle: React.CSSProperties = {
    marginBottom: '10px',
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
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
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
    minWidth: 0,
  }

  const rowTextStyle: React.CSSProperties = {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
    flex: 1,
  }

  const timeRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: token.colorTextSecondary,
    marginTop: '4px',
    minWidth: 0,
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
      {(sale.tags && sale.tags.length > 0) || onQuickTagsChange ? (
        <div style={{ marginBottom: '10px' }}>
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
            <div style={infoRowStyle}>
              <TagIcon size={14} weight="regular" style={{ color: token.colorTextSecondary }} />
              <LeadTagsDisplay tags={sale.tags ?? []} />
            </div>
          )}
        </div>
      ) : null}

      <div style={headerStyle}>
        <h3 style={titleStyle}>
          {sale.leadName ?? sale.customerName
            ? formatPersonName(sale.leadName ?? sale.customerName)
            : 'Cliente não informado'}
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
          <Building size={14} weight="regular" style={{ flexShrink: 0, display: 'block' }} />
          <span style={rowTextStyle}>{sale.propertyName ?? 'Avulso'}</span>
        </div>

        <div style={{ ...infoRowStyle, fontSize: '12px', color: token.colorTextSecondary }}>
          <span style={{ flexShrink: 0 }}>🏢</span>
          <span style={rowTextStyle}>{sale.companyName ?? 'Sem imobiliária'}</span>
        </div>

        <div style={infoRowStyle}>
          <span style={{ flexShrink: 0 }}>💰</span>
          <span style={rowTextStyle}>{formatCurrency(sale.saleValue)}</span>
        </div>

        <div style={infoRowStyle}>
          <User size={14} weight="regular" style={{ flexShrink: 0, display: 'block' }} />
          <span style={rowTextStyle}>{sale.brokerName ?? 'Sem corretor'}</span>
        </div>

        <div style={timeRowStyle}>
          <Calendar size={14} weight="regular" style={{ flexShrink: 0, display: 'block' }} />
          <span style={rowTextStyle}>Criada {getRelativeTime(sale.createdAt)}</span>
        </div>
      </div>
    </div>
  )
})

SaleCard.displayName = 'SaleCard'

export default SaleCard
