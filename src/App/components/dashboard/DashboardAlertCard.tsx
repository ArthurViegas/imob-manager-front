import React, { useState } from 'react'
import { theme } from 'antd'
import { CaretRight } from '@phosphor-icons/react'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { getAlertPriorityColors, type AlertPriority } from './dashboardColors'

export interface DashboardAlertCardProps {
  label: string
  count: number
  icon?: React.ReactNode
  priority?: AlertPriority
  onClick?: () => void
}

// Reusable, generic alert card. Prepared for future navigation (onClick),
// but does not implement navigation itself.
const DashboardAlertCard: React.FC<DashboardAlertCardProps> = ({
  label,
  count,
  icon,
  priority = 'medium',
  onClick,
}) => {
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const colors = getAlertPriorityColors(priority, mode === 'dark')
  const [hovered, setHovered] = useState(false)
  const isInteractive = Boolean(onClick)

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => isInteractive && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 14px',
        borderRadius: 10,
        background: colors.bg,
        border: `1px solid ${hovered ? colors.icon : colors.border}`,
        cursor: isInteractive ? 'pointer' : 'default',
        transition: 'border-color 0.2s ease',
      }}
    >
      {icon && (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: colors.icon,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, color: colors.text, fontWeight: 500 }}>{label}</div>
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, color: token.colorText }}>{count}</div>
      {isInteractive && <CaretRight size={14} weight="bold" style={{ color: colors.text, opacity: hovered ? 1 : 0.5 }} />}
    </div>
  )
}

export default DashboardAlertCard
