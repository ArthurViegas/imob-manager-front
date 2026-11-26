import React from 'react'
import { Skeleton, theme } from 'antd'
import { TrendUp, TrendDown } from '@phosphor-icons/react'
import DashboardAutoFitValue from './DashboardAutoFitValue'
import DashboardSparkline from './DashboardSparkline'
import { useBreakpoint } from '../../../hooks/useBreakpoint'

export interface DashboardMetricTrend {
  value: number
  isPositive: boolean
}

export interface DashboardMetricCardProps {
  title: string
  value: React.ReactNode
  subtitle?: string
  secondaryMetric?: React.ReactNode
  icon?: React.ReactNode
  color?: string
  trend?: DashboardMetricTrend
  sparklineData?: number[]
  loading?: boolean
  onClick?: () => void
  // Stacked layout (small icon beside the title) used by singleRow grids so
  // the value has the whole card width to auto-fit into.
  compact?: boolean
}

// Presentational only: knows nothing about Leads/Sales/Commissions.
// Reusable by Management, Broker, Financial and Commercial dashboards.
const DashboardMetricCard: React.FC<DashboardMetricCardProps> = ({
  title,
  value,
  subtitle,
  secondaryMetric,
  icon,
  color,
  trend,
  sparklineData,
  loading = false,
  onClick,
  compact = false,
}) => {
  const { token } = theme.useToken()
  const { isMobile } = useBreakpoint()
  const accent = color ?? token.colorPrimary
  const valueBaseSize = isMobile ? 15 : compact ? 18 : 20

  const titleEl = (
    <span
      style={{
        fontSize: isMobile ? 9 : 10,
        fontWeight: 600,
        letterSpacing: '0.02em',
        color: token.colorTextSecondary,
        textTransform: 'uppercase',
        lineHeight: 1.2,
        ...(compact ? { whiteSpace: 'nowrap' as const, overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } : {}),
      }}
    >
      {title}
    </span>
  )

  const metaEl = (subtitle || trend || secondaryMetric) && !loading ? (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'center' : 'flex-start', gap: isMobile ? 4 : 6, fontSize: isMobile ? 10 : 11, flexWrap: 'nowrap', overflow: 'hidden', minWidth: 0 }}>
      {trend && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontWeight: 600,
            color: trend.isPositive ? token.colorSuccess : token.colorError,
            whiteSpace: 'nowrap',
          }}
        >
          {trend.isPositive ? <TrendUp size={12} weight="bold" /> : <TrendDown size={12} weight="bold" />}
          {Math.abs(trend.value)}%
        </span>
      )}
      {subtitle && <span style={{ color: token.colorTextTertiary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subtitle}</span>}
      {secondaryMetric && <span style={{ color: token.colorTextSecondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{secondaryMetric}</span>}
    </div>
  ) : null

  if (compact) {
    return (
      <div
        onClick={onClick}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          padding: '8px 10px',
          borderRadius: 12,
          border: `1px solid ${token.colorBorderSecondary}`,
          background: token.colorBgContainer,
          boxShadow: token.boxShadowTertiary,
          cursor: onClick ? 'pointer' : 'default',
          transition: 'border-color 0.2s ease, transform 0.2s ease',
          height: '100%',
          overflow: 'hidden',
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, minWidth: 0 }}>
          {titleEl}
          {icon && (
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `${accent}1F`,
                color: accent,
                flexShrink: 0,
              }}
            >
              {icon}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
          {loading ? (
            <Skeleton active title={false} paragraph={{ rows: 1, width: '60%' }} />
          ) : (
            <DashboardAutoFitValue baseSize={valueBaseSize} style={{ color: token.colorText, flex: 1 }}>
              {value}
            </DashboardAutoFitValue>
          )}
          {!loading && (subtitle || trend || secondaryMetric) && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 10,
                color: token.colorTextSecondary,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                flexShrink: 0,
                maxWidth: '45%',
              }}
            >
              {trend && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600, color: trend.isPositive ? token.colorSuccess : token.colorError }}>
                  {trend.isPositive ? <TrendUp size={12} weight="bold" /> : <TrendDown size={12} weight="bold" />}
                  {Math.abs(trend.value)}%
                </span>
              )}
              {subtitle}
              {secondaryMetric}
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: isMobile ? 'center' : 'flex-start',
        textAlign: isMobile ? 'center' : undefined,
        gap: isMobile ? 6 : 12,
        padding: isMobile ? 10 : 12,
        borderRadius: 12,
        border: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgContainer,
        boxShadow: token.boxShadowTertiary,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color 0.2s ease, transform 0.2s ease',
        height: '100%',
        overflow: isMobile ? 'hidden' : undefined,
      }}
    >
      {/* Left: Circular Icon */}
      {icon && (
        <div
          style={{
            width: isMobile ? 28 : 40,
            height: isMobile ? 28 : 40,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: `${accent}1F`,
            color: accent,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      )}

      {/* Center: Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, alignItems: isMobile ? 'center' : 'stretch' }}>
        {titleEl}

        {loading ? (
          <Skeleton active title={false} paragraph={{ rows: 1, width: '60%' }} />
        ) : (
          <DashboardAutoFitValue baseSize={valueBaseSize} style={{ color: token.colorText }}>
            {value}
          </DashboardAutoFitValue>
        )}

        {metaEl}
      </div>

      {/* Right: Sparkline (desktop only) */}
      {sparklineData && !loading && !isMobile && (
        <div style={{ width: 60, flexShrink: 0 }}>
          <DashboardSparkline data={sparklineData} color={accent} height={32} />
        </div>
      )}
    </div>
  )
}

export default DashboardMetricCard
