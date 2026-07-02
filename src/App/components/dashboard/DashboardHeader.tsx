import React from 'react'
import { Button, Select, theme } from 'antd'
import { ArrowsClockwise, Sun, Moon } from '@phosphor-icons/react'
import { useThemeMode } from '../../../contexts/ThemeContext'

export interface DashboardHeaderProps {
  title: string
  periodLabel?: string
  onRefresh?: () => void
  refreshing?: boolean
  extra?: React.ReactNode
  showPeriodSelector?: boolean
  periodOptions?: Array<{ label: string; value: string }>
  onPeriodChange?: (value: string) => void
  showThemeToggle?: boolean
}

// Reusable page header for any dashboard (Management, Broker, Financial, Commercial).
const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  periodLabel,
  onRefresh,
  refreshing = false,
  extra,
  showPeriodSelector = false,
  periodOptions = [],
  onPeriodChange,
  showThemeToggle = false,
}) => {
  const { token } = theme.useToken()
  const { mode, toggleTheme } = useThemeMode()

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
      }}
    >
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, color: token.colorText }}>{title}</div>
        {periodLabel && (
          <div style={{ fontSize: 13, color: token.colorTextSecondary, marginTop: 2 }}>{periodLabel}</div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {showPeriodSelector && (
          <Select
            defaultValue={periodOptions[0]?.value}
            onChange={onPeriodChange}
            options={periodOptions}
            size="middle"
            style={{ width: 140 }}
          />
        )}
        {showThemeToggle && (
          <Button
            icon={mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            onClick={toggleTheme}
            type="text"
          />
        )}
        {extra}
        {onRefresh && (
          <Button icon={<ArrowsClockwise size={16} />} onClick={onRefresh} loading={refreshing}>
            Atualizar
          </Button>
        )}
      </div>
    </div>
  )
}

export default DashboardHeader
