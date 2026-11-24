import React, { useMemo } from 'react'
import { theme } from 'antd'
import { ArrowRight } from '@phosphor-icons/react'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import type { FunnelRelationshipKPI } from '../../../services/dashboardService'

export interface DashboardFunnelRelationshipGridProps {
  kpis: FunnelRelationshipKPI[]
}

interface RelationshipGroup {
  fromStageCode: string
  fromStageLabel: string
  items: FunnelRelationshipKPI[]
}

const formatRatio = (value: number): string =>
  value.toLocaleString('pt-BR', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })

// Groups the flat list of 15 relationships by their source stage (LEAD, VISITA, DOC,
// APROVADO, FECHAMENTO), preserving the order already returned by the API.
const groupByFromStage = (kpis: FunnelRelationshipKPI[]): RelationshipGroup[] => {
  const groups: RelationshipGroup[] = []
  const indexByCode = new Map<string, number>()

  for (const kpi of kpis) {
    let index = indexByCode.get(kpi.fromStageCode)
    if (index === undefined) {
      index = groups.length
      indexByCode.set(kpi.fromStageCode, index)
      groups.push({ fromStageCode: kpi.fromStageCode, fromStageLabel: kpi.fromStageLabel, items: [] })
    }
    groups[index].items.push(kpi)
  }

  return groups
}

// Compact grid of KPI squares, grouped by source stage, answering "how much of A
// was needed to produce one B?" for each of the 15 LEAD/VISITA/DOC/APROVADO/
// FECHAMENTO/VENDA relationships. Presentational only: receives the
// already-computed relationships from the API.
const DashboardFunnelRelationshipGrid: React.FC<DashboardFunnelRelationshipGridProps> = ({ kpis }) => {
  const { token } = theme.useToken()
  const { isMobile } = useBreakpoint()

  const groups = useMemo(() => groupByFromStage(kpis), [kpis])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div
        style={{
          display: 'grid',
          // Keep the funnel compact: LEAD gets the first row and the four
          // downstream source stages share the second row.
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, minmax(0, 1fr))',
          gap: isMobile ? 12 : 10,
        }}
      >
      {groups.map((group, groupIndex) => (
        <div
          key={group.fromStageCode}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            gridColumn: !isMobile && groupIndex === 0 ? '1 / -1' : undefined,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: token.colorPrimary,
              textTransform: 'uppercase',
              letterSpacing: '0.03em',
            }}
          >
            {group.fromStageLabel}
            <ArrowRight size={12} weight="bold" />
          </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile
                  ? 'repeat(2, minmax(0, 1fr))'
                : 'repeat(4, minmax(0, 1fr))',
              gap: isMobile ? 10 : 6,
              }}
            >
            {group.items.map((kpi) => {
              const ratioLabel = kpi.hasOutput && kpi.inputPerOutput !== null
                ? formatRatio(kpi.inputPerOutput)
                : '--'

              return (
                <div
                  key={`${kpi.fromStageCode}-${kpi.toStageCode}`}
                  role="group"
                  aria-label={`Relação ${kpi.fromStageLabel} para ${kpi.toStageLabel}: ${
                    kpi.hasOutput ? `${ratioLabel} ${kpi.fromStageLabel} por ${kpi.toStageLabel}` : 'sem resultado no período'
                  }, ${kpi.sourceCount} ${kpi.fromStageLabel}, ${kpi.destinationCount} ${kpi.toStageLabel}`}
                  style={{
                    padding: isMobile ? 10 : 8,
                    borderRadius: 8,
                    border: `1px solid ${token.colorBorderSecondary}`,
                    background: token.colorFillTertiary,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: isMobile ? 6 : 4,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: token.colorTextSecondary,
                      textTransform: 'uppercase',
                      letterSpacing: '0.02em',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {kpi.toStageLabel}
                  </div>

                  <div style={{ fontSize: isMobile ? 19 : 18, fontWeight: 700, color: kpi.hasOutput ? token.colorText : token.colorTextTertiary }}>
                    {ratioLabel}
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: token.colorTextSecondary,
                      lineHeight: 1.2,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {kpi.fromStageLabel} → {kpi.toStageLabel}
                  </div>

                </div>
              )
            })}
          </div>
        </div>
      ))}
      </div>
    </div>
  )
}

export default DashboardFunnelRelationshipGrid
