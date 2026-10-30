import React, { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { theme, Button } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { getSeriesColor } from './dashboardColors'
import { ArrowRight } from '@phosphor-icons/react'

export interface DonutChartData {
  name: string
  value: number
}

export interface DashboardDonutChartProps {
  data: DonutChartData[]
  height?: number
  innerRadius?: number
  outerRadius?: number
  showLegend?: boolean
  showTooltip?: boolean
  showCenterTotal?: boolean
  valueFormatter?: (value: number) => string
  emptyText?: string
  onViewAll?: () => void
}

// Generic donut chart component for categorical data visualization.
// Reusable for Leads by Origin, Sales by Type, Commission Distribution, etc.
// Theme-aware with dark/light mode support.
// Optional center total display and custom legend.
const DashboardDonutChart: React.FC<DashboardDonutChartProps> = ({
  data,
  height = 180,
  innerRadius = 55,
  outerRadius = 75,
  showLegend = true,
  showTooltip = true,
  showCenterTotal = true,
  valueFormatter,
  emptyText = 'Nenhum dado disponível',
  onViewAll,
}) => {
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'

  const chartData = useMemo(
    () => data.map((item) => ({
      ...item,
      value: Number.isFinite(item.value) ? item.value : 0,
    })),
    [data]
  )
  const hasData = chartData.length > 0 && chartData.some((d) => d.value > 0)

  const colors = useMemo(
    () => chartData.map((_, index) => getSeriesColor(index, isDark)),
    [chartData, isDark]
  )

  const formatValue = valueFormatter ?? ((value: number) => `${value}`)
  const totalValue = chartData.reduce((sum, item) => sum + item.value, 0)

  if (!hasData) {
    return (
      <div
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: token.colorTextSecondary,
          fontSize: 13,
        }}
      >
        {emptyText}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
        {/* Donut Chart with Center Total */}
        <div style={{ position: 'relative', width: showLegend ? '45%' : '100%' }}>
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={innerRadius}
                outerRadius={outerRadius}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index]} />
                ))}
              </Pie>
              {showTooltip && (
                <Tooltip
                  formatter={(value: number) => (Number.isFinite(value) ? formatValue(value) : '--')}
                  contentStyle={{
                    background: isDark ? '#1f1f1f' : token.colorBgElevated,
                    border: `1px solid ${isDark ? '#404040' : token.colorBorderSecondary}`,
                    borderRadius: 8,
                    color: isDark ? '#ffffff' : token.colorText,
                    boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.5)' : '0 2px 8px rgba(0, 0, 0, 0.1)',
                    zIndex: 1000,
                  }}
                  wrapperStyle={{ zIndex: 1000 }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>
          {/* Center Total */}
          {showCenterTotal && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 700, color: token.colorText, lineHeight: 1.2 }}>
                {formatValue(totalValue)}
              </div>
              <div style={{ fontSize: 11, color: token.colorTextSecondary, marginTop: 2 }}>Total</div>
            </div>
          )}
        </div>

        {/* Custom Legend - Vertical */}
        {showLegend && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {chartData.map((item, index) => (
              <div
                key={`legend-${index}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: colors[index],
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ color: token.colorText, fontWeight: 500 }}>{item.name}</span>
                  <span style={{ color: token.colorTextSecondary, fontSize: 11 }}>
                    {formatValue(item.value)} · {((item.value / totalValue) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View All Link */}
      {onViewAll && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            type="link"
            onClick={onViewAll}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 600,
              color: token.colorPrimary,
            }}
          >
            Ver todas as origens
            <ArrowRight size={14} weight="bold" />
          </Button>
        </div>
      )}
    </div>
  )
}

export default DashboardDonutChart
