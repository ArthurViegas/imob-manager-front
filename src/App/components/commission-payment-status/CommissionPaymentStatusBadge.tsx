import React from 'react'
import { Tooltip } from 'antd'
import { PaymentStatus } from '../../../services/commissionService'
import { useCommissionPaymentState } from './useCommissionPaymentState'
import PaymentProgressIndicator from './PaymentProgressIndicator'
import { formatBRL } from '../../common/helpers'

interface CommissionPaymentStatusBadgeProps {
  paymentStatus: PaymentStatus
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  variant?: 'compact' | 'detailed' | 'minimal'
  showProgress?: boolean
  showAmounts?: boolean
  size?: 'small' | 'default' | 'large'
}

const CommissionPaymentStatusBadge: React.FC<CommissionPaymentStatusBadgeProps> = ({
  paymentStatus,
  totalAmount,
  paidAmount,
  remainingAmount,
  variant = 'compact',
  showProgress = false,
  showAmounts = false,
  size = 'default',
}) => {
  const { label, iconComponent, shouldSpin, colors, percentage } = useCommissionPaymentState(
    paymentStatus,
    totalAmount,
    paidAmount
  )

  const Icon = iconComponent

  const sizeStyles = {
    small: { fontSize: '11px', padding: '2px 8px', gap: '4px' },
    default: { fontSize: '12px', padding: '4px 10px', gap: '6px' },
    large: { fontSize: '13px', padding: '6px 12px', gap: '8px' },
  }

  const currentSize = sizeStyles[size]

  const renderCompact = () => (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: currentSize.gap,
        padding: currentSize.padding,
        borderRadius: '12px',
        backgroundColor: colors.bg,
        border: `1px solid ${colors.border}`,
        color: colors.text,
        fontSize: currentSize.fontSize,
        fontWeight: 500,
        transition: 'all 0.2s ease',
        cursor: 'default',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.02)'
        e.currentTarget.style.borderColor = colors.icon
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)'
        e.currentTarget.style.borderColor = colors.border
      }}
    >
      <Icon spin={shouldSpin} style={{ color: colors.icon, fontSize: size === 'small' ? '12px' : '14px' }} />
      <span>{label}</span>
      {showProgress && (
        <PaymentProgressIndicator
          percentage={percentage}
          size="small"
          color={colors.progress}
          strokeWidth={3}
        />
      )}
    </div>
  )

  const renderDetailed = () => (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        gap: '4px',
        padding: '8px 12px',
        borderRadius: '8px',
        backgroundColor: colors.bg,
        border: `1px solid ${colors.border}`,
        color: colors.text,
        fontSize: '12px',
        minWidth: '140px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
        <Icon spin={shouldSpin} style={{ color: colors.icon, fontSize: '14px' }} />
        <span>{label}</span>
        <span style={{ marginLeft: 'auto', fontWeight: 600 }}>{percentage}%</span>
      </div>
      {showProgress && (
        <PaymentProgressIndicator
          percentage={percentage}
          size="small"
          color={colors.progress}
          strokeWidth={4}
        />
      )}
      {showAmounts && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', opacity: 0.9 }}>
          <span>Pago: {formatBRL(paidAmount)}</span>
          <span>Restante: {formatBRL(remainingAmount)}</span>
        </div>
      )}
    </div>
  )

  const renderMinimal = () => (
    <Tooltip title={`${label} - ${percentage}% pago`}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size === 'small' ? '24px' : '28px',
          height: size === 'small' ? '24px' : '28px',
          borderRadius: '50%',
          backgroundColor: colors.bg,
          border: `1px solid ${colors.border}`,
          color: colors.icon,
          transition: 'all 0.2s ease',
        }}
      >
        <Icon spin={shouldSpin} style={{ fontSize: size === 'small' ? '12px' : '14px' }} />
      </div>
    </Tooltip>
  )

  const tooltipContent = (
    <div>
      <div style={{ fontWeight: 500, marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '11px', opacity: 0.9 }}>
        <div>Total: {formatBRL(totalAmount)}</div>
        <div>Pago: {formatBRL(paidAmount)}</div>
        <div>Restante: {formatBRL(remainingAmount)}</div>
        <div>Progresso: {percentage}%</div>
      </div>
    </div>
  )

  if (variant === 'minimal') {
    return renderMinimal()
  }

  if (variant === 'detailed') {
    return renderDetailed()
  }

  return (
    <Tooltip title={tooltipContent} placement="top">
      {renderCompact()}
    </Tooltip>
  )
}

export default CommissionPaymentStatusBadge
