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

// Short labels keyed by stage code so the desktop single-line layout stays
// compact ("Documentação" -> "Doc"). Falls back to the API label.
const SHORT_STAGE_LABELS: Record<string, string> = {
  LEAD: 'Lead',
  VISITA: 'Visita',
  DOC: 'Doc',
  APROVADO: 'Aprovado',
  FECHAMENTO: 'Fech.',
  VENDA: 'Venda',
}

const shortStageLabel = (code: string, label: string): string =>
  SHORT_STAGE_LABELS[code] ?? label

interface RelationshipCardProps {
  kpi: FunnelRelationshipKPI
  isMobile: boolean
  showFromLabel?: boolean
}

// Single KPI square. On the compact (row 2) layout, only the destination stage
// is shown as a caption, since the cluster header already states the source
// stage. Labels always wrap instead of truncating with an ellipsis.
const RelationshipCard: React.FC<RelationshipCardProps> = ({ kpi, isMobile, showFromLabel }) => {
  const { token } = theme.useToken()
  const ratioLabel = kpi.hasOutput && kpi.inputPerOutput !== null
    ? formatRatio(kpi.inputPerOutput)
    : '--'

  return (
    <div
      role="group"
      aria-label={`Relação ${kpi.fromStageLabel} para ${kpi.toStageLabel}: ${
        kpi.hasOutput ? `${ratioLabel} ${kpi.fromStageLabel} por ${kpi.toStageLabel}` : 'sem resultado no período'
      }, ${kpi.sourceCount} ${kpi.fromStageLabel}, ${kpi.destinationCount} ${kpi.toStageLabel}`}
      style={{
        padding: isMobile ? 10 : '5px 8px',
        borderRadius: 8,
        border: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorFillTertiary,
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        minWidth: 0,
        flex: isMobile ? undefined : 1,
      }}
    >
      <div style={{ fontSize: isMobile ? 19 : 16, fontWeight: 700, lineHeight: 1.1, color: kpi.hasOutput ? token.colorText : token.colorTextTertiary }}>
        {ratioLabel}
      </div>

      <div
        style={{
          fontSize: 10,
          fontWeight: 600,
          color: token.colorTextSecondary,
          lineHeight: 1.2,
          whiteSpace: 'normal',
          wordBreak: 'break-word',
        }}
      >
        {showFromLabel
          ? `${kpi.fromStageLabel} → ${kpi.toStageLabel}`
          : shortStageLabel(kpi.toStageCode, kpi.toStageLabel)}
      </div>
    </div>
  )
}

// Compact layout, grouped by source stage, answering "how much of A was
// needed to produce one B?" for each of the 15 LEAD/VISITA/DOC/APROVADO/
// FECHAMENTO/VENDA relationships. Presentational only: receives the
// already-computed relationships from the API.
//
// Desktop: every source-stage group (label + its cards) is a cluster in a
// single non-wrapping row; each cluster grows proportionally to its card
// count and its cards stretch evenly, so the section always spans the full
// width in exactly one line. Labels wrap inside cards on tighter widths.
// Mobile: each group keeps its own stacked section (2 cards per line) for
// easier scanning on small screens.
const DashboardFunnelRelationshipGrid: React.FC<DashboardFunnelRelationshipGridProps> = ({ kpis }) => {
  const { token } = theme.useToken()
  const { isMobile } = useBreakpoint()

  const groups = useMemo(() => groupByFromStage(kpis), [kpis])

  const groupHeader = (group: RelationshipGroup) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        fontSize: 11,
        fontWeight: 700,
        color: token.colorPrimary,
        textTransform: 'uppercase',
        letterSpacing: '0.03em',
        whiteSpace: 'nowrap',
      }}
    >
      {shortStageLabel(group.fromStageCode, group.fromStageLabel)}
      <ArrowRight size={11} weight="bold" />
    </div>
  )

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {groups.map((group) => (
          <div key={group.fromStageCode} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {groupHeader(group)}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
              {group.items.map((kpi) => (
                <RelationshipCard key={`${kpi.fromStageCode}-${kpi.toStageCode}`} kpi={kpi} isMobile showFromLabel />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'nowrap',
        alignItems: 'flex-start',
        gap: 16,
      }}
    >
      {groups.map((group) => (
        <div
          key={group.fromStageCode}
          style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: `${group.items.length} 1 0`, minWidth: 0 }}
        >
          {groupHeader(group)}
          <div style={{ display: 'flex', gap: 6 }}>
            {group.items.map((kpi) => (
              <RelationshipCard key={`${kpi.fromStageCode}-${kpi.toStageCode}`} kpi={kpi} isMobile={false} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default DashboardFunnelRelationshipGrid
