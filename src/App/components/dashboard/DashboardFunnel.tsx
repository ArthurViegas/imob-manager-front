import React from 'react'
import { theme } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import { getSeriesColor } from './dashboardColors'
import type { FunnelStage, FunnelSummary } from '../../../services/dashboardService'

export interface DashboardFunnelProps {
  stages: FunnelStage[]
  stageLabels?: Record<string, string>
  stageColors?: Record<string, string>
  height?: number
  showSummary?: boolean
  funnelSummary?: FunnelSummary
}

// Trapezoid funnel visualization with legend on left and funnel on right.
// Each stage is narrower than the previous (true funnel shape).
// Optional summary cards at bottom for overall conversion, average time, total sales.
const DashboardFunnel: React.FC<DashboardFunnelProps> = ({ stages, stageLabels, stageColors, height = 200, showSummary = false, funnelSummary }) => {
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const { isMobile } = useBreakpoint()

  const funnelLevels = stages.map((stage, index) => ({
    label: stageLabels?.[stage.stage] ?? stage.stage,
    count: stage.count,
    percentage: stage.percentage,
    color: stageColors?.[stage.stage] ?? getSeriesColor(index, isDark),
  }))

  // Calculate trapezoid widths - each stage narrower than previous
  const levelHeight = (height - 20) / funnelLevels.length
  const maxFunnelWidth = 280
  const minFunnelWidth = 80

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Funnel body with legend and visualization */}
      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 12 : 24, alignItems: isMobile ? 'stretch' : 'center' }}>
        {/* Legend - compact table layout */}
        <div style={{ width: isMobile ? '100%' : 200, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {funnelLevels.map((level, index) => (
            <div
              key={`legend-${index}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '4px 0',
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: level.color,
                  flexShrink: 0,
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: token.colorText, minWidth: isMobile ? 0 : 120, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{level.label}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: token.colorText, width: 24, textAlign: 'right', flexShrink: 0 }}>{level.count}</div>
                <div style={{ fontSize: 11, color: token.colorTextSecondary, width: 36, textAlign: 'right', flexShrink: 0 }}>
                  {level.percentage.toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trapezoid Funnel */}
        <div
          style={{
            width: isMobile ? '100%' : maxFunnelWidth,
            height,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          {funnelLevels.map((level, index) => {
            // Calculate width: wider at bottom, narrower at top
            const progress = index / (funnelLevels.length - 1)
            const width = isMobile
              ? `${100 - (100 - (minFunnelWidth / maxFunnelWidth) * 100) * progress}%`
              : maxFunnelWidth - (maxFunnelWidth - minFunnelWidth) * progress

            return (
              <div
                key={`funnel-level-${index}`}
                style={{
                  width,
                  height: levelHeight - 4,
                  backgroundColor: level.color,
                  borderRadius: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 600,
                  boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.1)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 700 }}>{level.count}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Summary Cards - moved below funnel */}
      {showSummary && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? 'repeat(3, 1fr)' : 'repeat(3, auto)',
            gap: isMobile ? 8 : 12,
            justifyContent: 'flex-start',
          }}
        >
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: `${token.colorPrimary}1A`,
              border: `1px solid ${token.colorPrimary}33`,
              minWidth: isMobile ? 0 : 140,
            }}
          >
            <div style={{ fontSize: isMobile ? 9 : 10, fontWeight: 600, color: token.colorTextSecondary, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.02em' }}>CONVERSÃO GERAL</div>
            <div style={{ fontSize: isMobile ? 15 : 18, fontWeight: 700, color: token.colorText }}>
              {funnelSummary?.overallConversionRate ? funnelSummary.overallConversionRate.toFixed(1) : '0.0'}%
            </div>
          </div>
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: token.colorFillTertiary,
              border: `1px solid ${token.colorBorderSecondary}`,
              minWidth: isMobile ? 0 : 140,
            }}
          >
            <div style={{ fontSize: isMobile ? 9 : 10, fontWeight: 600, color: token.colorTextSecondary, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.02em' }}>TEMPO MÉDIO</div>
            <div style={{ fontSize: isMobile ? 15 : 18, fontWeight: 700, color: token.colorText }}>
              {funnelSummary?.averageSalesCycleDays ? `${funnelSummary.averageSalesCycleDays.toFixed(0)} dias` : '-- dias'}
            </div>
          </div>
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: token.colorFillTertiary,
              border: `1px solid ${token.colorBorderSecondary}`,
              minWidth: isMobile ? 0 : 140,
            }}
          >
            <div style={{ fontSize: isMobile ? 9 : 10, fontWeight: 600, color: token.colorTextSecondary, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.02em' }}>TOTAL VENDAS</div>
            <div style={{ fontSize: isMobile ? 15 : 18, fontWeight: 700, color: token.colorText }}>
              {funnelSummary?.completedSalesCount ?? 0}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardFunnel
