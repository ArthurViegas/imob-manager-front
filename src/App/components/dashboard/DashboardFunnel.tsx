import React from 'react'
import { theme } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import { getSeriesColor } from './dashboardColors'
import { toTitleCase } from '../../common/helpers'
import type { FunnelStage, FunnelSummary } from '../../../services/dashboardService'

export interface DashboardFunnelProps {
  stages: FunnelStage[]
  stageLabels?: Record<string, string>
  stageColors?: Record<string, string>
  height?: number
  showSummary?: boolean
  funnelSummary?: FunnelSummary
  cacheUpdatedAt?: string
}

// Inverted pyramid visualization with cumulative milestone totals. The width
// follows the configured stage position, not the value, so the visual language
// remains stable even when cumulative totals do not decrease perfectly.
const normalizeStageLabel = (label: string, requiredStageTypeCode?: string): string => {
  if (requiredStageTypeCode === 'LEAD_ENTRY') return 'Novo Lead'
  if (requiredStageTypeCode === 'LEAD_ACCEPTED') return 'Lead Aceito'

  const spacedLabel = label
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')

  return toTitleCase(spacedLabel)
}

const DashboardFunnel: React.FC<DashboardFunnelProps> = ({
  stages,
  stageLabels,
  stageColors,
  height = 200,
  showSummary = false,
  funnelSummary,
  cacheUpdatedAt,
}) => {
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const { isMobile } = useBreakpoint()

  const funnelLevels = stages.map((stage, index) => ({
    label: normalizeStageLabel(stageLabels?.[stage.stage] ?? stage.stage, stage.requiredStageTypeCode),
    count: stage.count,
    noResponseCount: stage.noResponseCount ?? 0,
    stoppedRespondingCount: stage.stoppedRespondingCount ?? 0,
    unmarkedCount: Math.max(
      stage.count - (stage.noResponseCount ?? 0) - (stage.stoppedRespondingCount ?? 0),
      0,
    ),
    percentage: stage.percentage,
    color: stageColors?.[stage.stage] ?? getSeriesColor(index, isDark),
  }))
  const totalNoResponse = funnelLevels.reduce((total, level) => total + level.noResponseCount, 0)
  const totalStoppedResponding = funnelLevels.reduce((total, level) => total + level.stoppedRespondingCount, 0)

  // Use the same row height and gap for the legend and funnel bars so each stage aligns exactly.
  const levelGap = 6
  const funnelHeight = Math.max(height, funnelLevels.length * 24 + Math.max(funnelLevels.length - 1, 0) * levelGap)
  const levelHeight = (funnelHeight - Math.max(funnelLevels.length - 1, 0) * levelGap) / Math.max(funnelLevels.length, 1)
  const maxFunnelWidth = 420
  const minFunnelWidth = 120

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cacheUpdatedAt && (
        <div style={{ color: token.colorTextSecondary, fontSize: 11 }}>
          Dados dos totais atualizados às {new Date(cacheUpdatedAt).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      )}
      {/* Funnel body with legend and visualization */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'minmax(280px, 1fr) minmax(300px, 1.2fr)',
          gap: isMobile ? 12 : 28,
          alignItems: 'start',
        }}
      >
        {/* Legend - compact table layout */}
        <div
          style={{
            display: 'grid',
            gridTemplateRows: `repeat(${Math.max(funnelLevels.length, 1)}, minmax(0, 1fr))`,
            gap: levelGap,
            height: funnelHeight,
            minWidth: 0,
          }}
        >
          {funnelLevels.map((level, index) => (
            <div
              key={`legend-${index}`}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) 76px',
                alignItems: 'center',
                gap: 12,
                minHeight: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: level.color,
                    flexShrink: 0,
                  }}
                />
                <div style={{ fontSize: 12, fontWeight: 500, color: token.colorText, minWidth: 0, lineHeight: 1.35 }}>
                  {level.label}
                </div>
              </div>
              <div style={{ fontSize: 11, color: token.colorTextSecondary, textAlign: 'right', whiteSpace: 'nowrap' }}>
                <strong style={{ color: token.colorText }}>{level.count}</strong> · {level.percentage.toFixed(1)}%
              </div>
            </div>
          ))}
        </div>

        {/* Inverted pyramid: each bar is a cumulative total, with width based
            on its position rather than on the count. */}
        <div
          style={{
            width: '100%',
            maxWidth: maxFunnelWidth,
            height: funnelHeight,
            justifySelf: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: levelGap,
          }}
        >
          {funnelLevels.map((level, index) => {
            const progress = index / Math.max(funnelLevels.length - 1, 1)
            const width = isMobile
              ? `${100 - (100 - (minFunnelWidth / maxFunnelWidth) * 100) * progress}%`
              : `${maxFunnelWidth - (maxFunnelWidth - minFunnelWidth) * progress}px`

            return (
              <div
                key={`funnel-level-${index}`}
                style={{
                  width,
                  height: levelHeight,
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
                <div
                  style={{
                    display: 'flex',
                    width: '100%',
                    height: '100%',
                    alignItems: 'stretch',
                    justifyContent: 'center',
                  }}
                >
                  {level.unmarkedCount > 0 && (
                    <div
                      style={{
                        flex: level.unmarkedCount,
                        minWidth: 34,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 8px',
                        fontSize: 16,
                        fontWeight: 700,
                      }}
                    >
                      {level.unmarkedCount}
                    </div>
                  )}
                  {level.noResponseCount > 0 && (
                    <div
                      style={{
                        flex: level.noResponseCount,
                        minWidth: 34,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 8px',
                        backgroundColor: level.color,
                        filter: 'brightness(1.18) saturate(0.8)',
                        fontSize: 16,
                        fontWeight: 700,
                      }}
                      title={`${level.noResponseCount} sem resposta`}
                    >
                      {level.noResponseCount}
                    </div>
                  )}
                  {level.stoppedRespondingCount > 0 && (
                    <div
                      style={{
                        flex: level.stoppedRespondingCount,
                        minWidth: 34,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 8px',
                        backgroundColor: 'rgba(0, 0, 0, 0.28)',
                        fontSize: 16,
                        fontWeight: 700,
                      }}
                      title={`${level.stoppedRespondingCount} pararam de responder`}
                    >
                      {level.stoppedRespondingCount}
                    </div>
                  )}
                  {level.count === 0 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        fontSize: 16,
                        fontWeight: 700,
                      }}
                    >
                      0
                    </div>
                  )}
                </div>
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
            gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, auto)',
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
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: 'rgba(250, 173, 20, 0.12)',
              border: '1px solid rgba(250, 173, 20, 0.3)',
              minWidth: isMobile ? 0 : 140,
            }}
          >
            <div style={{ fontSize: isMobile ? 9 : 10, fontWeight: 600, color: token.colorTextSecondary, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.02em' }}>SEM RESPOSTA</div>
            <div style={{ fontSize: isMobile ? 15 : 18, fontWeight: 700, color: token.colorText }}>
              {totalNoResponse}
            </div>
          </div>
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: 'rgba(120, 53, 15, 0.18)',
              border: '1px solid rgba(120, 53, 15, 0.35)',
              minWidth: isMobile ? 0 : 160,
            }}
          >
            <div style={{ fontSize: isMobile ? 9 : 10, fontWeight: 600, color: token.colorTextSecondary, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.02em' }}>PARARAM DE RESPONDER</div>
            <div style={{ fontSize: isMobile ? 15 : 18, fontWeight: 700, color: token.colorText }}>
              {totalStoppedResponding}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardFunnel
