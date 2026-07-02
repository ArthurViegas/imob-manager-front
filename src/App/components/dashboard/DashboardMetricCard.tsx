import React from 'react'
import { Skeleton, theme } from 'antd'
import { TrendUp, TrendDown } from '@phosphor-icons/react'
import DashboardSparkline from './DashboardSparkline'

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
}) => {
  const { token } = theme.useToken()
  const accent = color ?? token.colorPrimary

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: 12,
        border: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgContainer,
        boxShadow: token.boxShadowTertiary,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color 0.2s ease, transform 0.2s ease',
        height: '100%',
      }}
    >
      {/* Left: Circular Icon */}
      {icon && (
        <div
          style={{
            width: 40,
            height: 40,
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
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.02em',
            color: token.colorTextSecondary,
            textTransform: 'uppercase',
          }}
        >
          {title}
        </span>

        {loading ? (
          <Skeleton active title={false} paragraph={{ rows: 1, width: '60%' }} />
        ) : (
          <div style={{ fontSize: 20, fontWeight: 700, color: token.colorText, lineHeight: 1.2 }}>{value}</div>
        )}

        {(subtitle || trend || secondaryMetric) && !loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
            {trend && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontWeight: 600,
                  color: trend.isPositive ? token.colorSuccess : token.colorError,
                }}
              >
                {trend.isPositive ? <TrendUp size={12} weight="bold" /> : <TrendDown size={12} weight="bold" />}
                {Math.abs(trend.value)}%
              </span>
            )}
            {subtitle && <span style={{ color: token.colorTextTertiary }}>{subtitle}</span>}
            {secondaryMetric && <span style={{ color: token.colorTextSecondary }}>{secondaryMetric}</span>}
          </div>
        )}
      </div>

      {/* Right: Sparkline */}
      {sparklineData && !loading && (
        <div style={{ width: 60, flexShrink: 0 }}>
          <DashboardSparkline data={sparklineData} color={accent} height={32} />
        </div>
      )}
    </div>
  )
}

export default DashboardMetricCard
