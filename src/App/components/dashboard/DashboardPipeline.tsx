import React from 'react'
import { theme } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { getSeriesColor } from './dashboardColors'
import type { StatusGroup } from '../../../services/dashboardService'

export interface DashboardPipelineProps {
  groups: StatusGroup[]
  statusLabels?: Record<string, string>
}

// Generic status pipeline. Consumes StatusGroupDTO shape as-is.
// Works for Lead Pipeline, Sales Pipeline, Commission Pipeline, etc.
// Never hardcodes a specific status enum.
const DashboardPipeline: React.FC<DashboardPipelineProps> = ({ groups, statusLabels }) => {
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {groups.map((group, index) => {
        const color = getSeriesColor(index, isDark)
        const displayLabel = statusLabels?.[group.status] ?? group.status

        return (
          <div key={group.status} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 13, color: token.colorText, fontWeight: 500 }}>{displayLabel}</span>
              <span style={{ fontSize: 12, color: token.colorTextSecondary }}>
                {group.count} · {group.percentage.toFixed(1)}%
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 6,
                borderRadius: 4,
                background: token.colorFillSecondary,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.min(100, Math.max(0, group.percentage))}%`,
                  height: '100%',
                  borderRadius: 4,
                  background: color,
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default DashboardPipeline
