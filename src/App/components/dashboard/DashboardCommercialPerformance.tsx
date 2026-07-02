import React from 'react'
import { theme, Button } from 'antd'
import { TrendUp, TrendDown, ChartLine, CurrencyDollar, Target, Clock, ArrowRight } from '@phosphor-icons/react'
import { formatBRL, formatPercent } from '../../common/helpers'

export interface CommercialPerformanceProps {
  salesThisMonth?: number
  vgvThisMonth?: number
  conversionRate?: number
  averageSalesCycle?: number
  loading?: boolean
  onViewReport?: () => void
}

// Commercial Performance metrics panel with 2x2 grid.
// Displays key commercial KPIs: Average Ticket, Conversion Rate, Sales This Month, Average Sales Cycle.
// Gracefully hides metrics that are not available (null/undefined).
// Theme-aware with dark/light mode support.
const DashboardCommercialPerformance: React.FC<CommercialPerformanceProps> = ({
  salesThisMonth,
  vgvThisMonth,
  conversionRate,
  averageSalesCycle,
  loading = false,
  onViewReport,
}) => {
  const { token } = theme.useToken()

  // Calculate Average Ticket if data is available
  const averageTicket = salesThisMonth && salesThisMonth > 0 && vgvThisMonth
    ? vgvThisMonth / salesThisMonth
    : null

  const metrics = [
    {
      title: 'Ticket Médio',
      value: averageTicket != null ? formatBRL(averageTicket) : null,
      icon: <CurrencyDollar size={20} weight="bold" />,
      color: '#FF7A18',
      available: averageTicket != null,
    },
    {
      title: 'Taxa de Conversão',
      value: conversionRate != null ? formatPercent(conversionRate, 1) : null,
      icon: <Target size={20} weight="bold" />,
      color: '#4ADE80',
      available: conversionRate != null,
    },
    {
      title: 'Vendas no Mês',
      value: salesThisMonth != null ? salesThisMonth : null,
      icon: <ChartLine size={20} weight="bold" />,
      color: '#60A5FA',
      available: salesThisMonth != null,
    },
    {
      title: 'Ciclo Médio de Vendas',
      value: averageSalesCycle != null ? `${averageSalesCycle} dias` : null,
      icon: <Clock size={20} weight="bold" />,
      color: '#C084FC',
      available: averageSalesCycle != null,
    },
  ]

  const availableMetrics = metrics.filter((m) => m.available)

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                padding: 12,
                borderRadius: 8,
                background: token.colorFillTertiary,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: token.colorFill,
                }}
              />
              <div>
                <div
                  style={{
                    width: '70%',
                    height: 10,
                    borderRadius: 4,
                    background: token.colorFill,
                    marginBottom: 8,
                  }}
                />
                <div
                  style={{
                    width: '50%',
                    height: 20,
                    borderRadius: 4,
                    background: token.colorFill,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (availableMetrics.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 120,
          color: token.colorTextSecondary,
          fontSize: 13,
        }}
      >
        Nenhuma métrica disponível
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* 2x2 Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {availableMetrics.map((metric, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: 12,
              borderRadius: 8,
              background: `${metric.color}1A`,
              border: `1px solid ${metric.color}33`,
              minHeight: 72,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: metric.color,
                color: '#fff',
                flexShrink: 0,
              }}
            >
              {metric.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: token.colorTextSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.02em',
                  marginBottom: 2,
                }}
              >
                {metric.title}
              </div>
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: token.colorText,
                  lineHeight: 1.2,
                }}
              >
                {metric.value}
              </div>
            </div>
          </div>
        ))}
      </div>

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
            Ver relatório completo
            <ArrowRight size={14} weight="bold" />
          </Button>
        </div>
      )}
    </div>
  )
}

export default DashboardCommercialPerformance
