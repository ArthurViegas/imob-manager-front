import React, { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, User, Building, CheckCircle } from '@phosphor-icons/react'
import { Sale, SaleStatus } from '../../../types/sale'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/pt-br'

dayjs.extend(relativeTime)
dayjs.locale('pt-br')

interface SaleCardProps {
  sale: Sale
  onClick: (sale: Sale) => void
  disabled?: boolean
}

const SaleCard: React.FC<SaleCardProps> = memo(({ sale, onClick, disabled = false }) => {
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

  const isCompleted = sale.status === SaleStatus.Completed
  const isCancelled = sale.status === SaleStatus.Cancelled

  const cardStyle: React.CSSProperties = {
    ...dndStyle,
    background: 'var(--app-surface)',
    border: isCompleted 
      ? '1px solid rgba(82, 196, 26, 0.3)' 
      : isCancelled 
        ? '1px solid rgba(245, 34, 45, 0.3)'
        : '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    cursor: disabled ? 'default' : 'grab',
    transition: 'all 0.2s ease',
  }

  const headerStyle: React.CSSProperties = {
    marginBottom: '12px',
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
    color: 'rgba(255, 255, 255, 0.7)',
  }

  const timeRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.4)',
    marginTop: '4px',
  }

  const badgesStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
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
          {sale.customerName ?? 'Cliente não informado'}
        </h3>
      </div>

      <div style={contentStyle}>
        <div style={infoRowStyle}>
          <Building size={14} weight="regular" />
          <span>{sale.propertyName ?? 'Imóvel não informado'}</span>
        </div>

        {sale.companyName && (
          <div style={{ ...infoRowStyle, fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>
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

        <div style={timeRowStyle}>
          <Calendar size={14} weight="regular" />
          <span>Criada {getRelativeTime(sale.createdAt)}</span>
        </div>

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
