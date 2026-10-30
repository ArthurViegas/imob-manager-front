import React, { useMemo } from 'react'
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, LabelList } from 'recharts'
import { theme, Button, Select } from 'antd'
import type { TrendData } from '../../../services/dashboardService'
import { ArrowRight } from '@phosphor-icons/react'

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

export interface DashboardTrendChartProps {
  data: TrendData[]
  color?: string
  height?: number
  valueFormatter?: (value: number) => string
  showPeriodSelector?: boolean
  periodOptions?: Array<{ label: string; value: string }>
  onPeriodChange?: (value: string) => void
  onViewReport?: () => void
  showLabels?: boolean
}

// Renders TrendDataDTO[] (label + value) as-is. Labels come from the
// backend; this component never generates its own labels.
// Optional period selector and view report link.
const DashboardTrendChart: React.FC<DashboardTrendChartProps> = ({
  data,
  color,
  height = 180,
  valueFormatter,
  showPeriodSelector = false,
  periodOptions = [],
  onPeriodChange,
  onViewReport,
  showLabels = false,
}) => {
  const { token } = theme.useToken()
  const accent = color ?? token.colorPrimary

  const chartData = useMemo(
    () => data.map((point) => ({
      label: point.label || point.period,
      value: isFiniteNumber(point.value) ? point.value : null,
    })),
    [data]
  )

  const formatValue = valueFormatter ?? ((value: number) => `${value}`)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header with Period Selector */}
      {(showPeriodSelector || onViewReport) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {showPeriodSelector && (
            <Select
              defaultValue={periodOptions[0]?.value}
              onChange={onPeriodChange}
              options={periodOptions}
              size="small"
              style={{ width: 140 }}
            />
          )}
        </div>
      )}

      {/* Chart */}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id={`colorGradient-${accent.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={accent} stopOpacity={0.3} />
              <stop offset="95%" stopColor={accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={token.colorBorderSecondary} opacity={0.3} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: token.colorTextSecondary }} />
          <YAxis
            width={80}
            tick={{ fontSize: 11, fill: token.colorTextSecondary }}
            tickFormatter={(value: unknown) => (isFiniteNumber(value) ? formatValue(value) : '')}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div
                    style={{
                      background: token.colorBgElevated,
                      border: `1px solid ${token.colorBorderSecondary}`,
                      borderRadius: 8,
                      padding: 8,
                      color: token.colorText,
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 12 }}>
                      {isFiniteNumber(payload[0].value) ? formatValue(payload[0].value) : '--'}
                    </div>
                  </div>
                )
              }
              return null
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={accent}
            strokeWidth={2}
            fill={`url(#colorGradient-${accent.replace('#', '')})`}
            dot={{ fill: accent, strokeWidth: 2, r: 3 }}
            activeDot={{ r: 5 }}
            connectNulls
          >
            {showLabels && (
              <LabelList
                dataKey="value"
                position="top"
                formatter={(value: React.ReactNode) => (
                  isFiniteNumber(value) ? formatValue(value) : ''
                )}
                style={{ fontSize: 11, fontWeight: 600, fill: token.colorText }}
              />
            )}
          </Area>
        </AreaChart>
      </ResponsiveContainer>

      {/* View Report Link */}
      {onViewReport && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            type="link"
            onClick={onViewReport}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 600,
              color: token.colorPrimary,
            }}
          >
            Ver relatório de vendas
            <ArrowRight size={14} weight="bold" />
          </Button>
        </div>
      )}
    </div>
  )
}

export default DashboardTrendChart
