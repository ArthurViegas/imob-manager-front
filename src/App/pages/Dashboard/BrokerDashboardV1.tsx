import React, { useMemo, useEffect, useCallback, useState } from 'react'
import { Row, Col, Alert, Button, Tooltip } from 'antd'
import {
  UsersThree,
  Handshake,
  CurrencyDollar,
  Wallet,
  Target,
  ArrowsClockwise,
  TrendUp,
  ArrowRight,
  Info,
  ClockCounterClockwise,
} from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import {
  AnalyticsDashboardFilters,
  createDefaultAnalyticsDashboardFilters,
  DashboardSection,
  DashboardMetricGrid,
  DashboardMetricCard,
  DashboardFunnel,
  DashboardFunnelRelationshipGrid,
  DashboardDonutChart,
  DashboardTrendChart,
} from '../../components/dashboard'
import { useBrokerDashboard } from '../../../hooks/useBrokerDashboard'
import { useFunnelRelationshipAnalytics } from '../../../hooks/useFunnelRelationshipAnalytics'
import { formatBRL, formatPercent } from '../../common/helpers'
import { useHeaderControls } from '../../../contexts/HeaderControlsContext'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useBreakpoint } from '../../../hooks/useBreakpoint'

dayjs.locale('pt-br')

// Broker Funnel stage colors - Lead stages (1-5) use blue/green palette, Sales stages (6-7) use teal/emerald palette
const BROKER_FUNNEL_STAGE_COLORS: Record<string, string> = {
  NewLead: '#3B82F6',
  AcceptedLead: '#22C55E',
  Docs: '#F59E0B',
  Analysis: '#EF4444',
  Approved: '#8B5CF6',
  ContractSigned: '#14B8A6',
  Sold: '#10B981',
}

// Lead Source labels mapping - maps backend source names to Portuguese labels
const LEAD_SOURCE_LABELS: Record<string, string> = {
  Unknown: 'Desconhecido',
  Facebook: 'Facebook',
  Instagram: 'Instagram',
  Website: 'Website',
  Referral: 'Indicação',
  WalkIn: 'Visita ao escritório',
  WhatsApp: 'WhatsApp',
  Other: 'Outro',
  Manual: 'Desconhecido',
}

const BrokerDashboardV1: React.FC = () => {
  const [filters, setFilters] = useState(createDefaultAnalyticsDashboardFilters)
  const { data, loading, error, refresh } = useBrokerDashboard(filters)
  const { data: funnelRelationships, loading: funnelRelationshipsLoading, refresh: refreshFunnelRelationships } = useFunnelRelationshipAnalytics(filters)
  const { setControls } = useHeaderControls()
  const { mode } = useThemeMode()
  const { isMobile } = useBreakpoint()
  const navigate = useNavigate()
  const isDark = mode === 'dark'

  const refreshAll = useCallback(() => {
    refresh()
    refreshFunnelRelationships()
  }, [refresh, refreshFunnelRelationships])

  // On mobile the TopBar hides header controls, so render the refresh button in the page body
  const refreshButton = useMemo(
    () => (
      <Button
        icon={<ArrowsClockwise size={16} />}
        onClick={refreshAll}
        loading={loading}
        size="middle"
        aria-label="Atualizar"
      />
    ),
    [refreshAll, loading],
  )

  // Set header controls on mount, clear on unmount
  useEffect(() => {
    setControls({ refreshButton })

    return () => setControls({})
  }, [refreshButton, setControls])

  const kpis = data?.kpIs
  const leadFunnel = data?.leadFunnel
  const funnelSummary = data?.funnelSummary
  const performance = data?.performance
  const leadSourceDistribution = data?.leadSourceDistribution
  const monthlySalesTrend = data?.monthlySalesTrend
  const priorities = data?.priorities

  // Transform lead source distribution for donut chart
  const leadSourceChartData = useMemo(() => {
    if (!leadSourceDistribution?.length) return []
    return leadSourceDistribution.map((item) => ({
      name: LEAD_SOURCE_LABELS[item.category] ?? item.category,
      value: item.count,
    }))
  }, [leadSourceDistribution])

  // Mock sparkline data for KPI cards (decorative)
  const sparklineData = [10, 15, 12, 18, 14, 20, 16, 22, 19, 25]

  const getPriorityNavigationPath = (navigationPath: string) => (
    navigationPath === '/leads' ? '/leads/kanban' : navigationPath
  )

  const performanceCardStyle = (rgb: string): React.CSSProperties => ({
    height: 62,
    padding: '10px 12px',
    borderRadius: 8,
    background: `rgba(${rgb}, 0.1)`,
    border: `1px solid rgba(${rgb}, 0.2)`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  })

  const performanceTitleStyle: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 600,
    color: isDark ? '#6B7599' : '#64748b',
    marginBottom: 2,
    textTransform: 'uppercase',
    lineHeight: 1.2,
  }

  const performanceDescriptionStyle: React.CSSProperties = {
    fontSize: 10,
    color: isDark ? '#6B7599' : '#64748b',
    lineHeight: 1.2,
  }

  const performanceValueStyle: React.CSSProperties = {
    fontSize: 18,
    fontWeight: 700,
    color: isDark ? '#E6ECFF' : '#1e293b',
    lineHeight: 1.2,
    textAlign: 'right',
    flexShrink: 0,
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && <Alert type="error" message={error} showIcon />}

      <AnalyticsDashboardFilters filters={filters} onFiltersChange={setFilters} />

      {/* Row 1: 5 KPI Cards */}
      <DashboardMetricGrid>
        <DashboardMetricCard
          title="Leads Recebidos"
          value={kpis?.leadsReceivedThisMonth ?? 0}
          subtitle="Mês Atual"
          secondaryMetric={`${kpis?.leadsReceivedToday ?? 0} hoje`}
          icon={<UsersThree size={18} weight="bold" />}
          color="#60A5FA"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Leads Aceitos"
          value={kpis?.leadsAccepted ?? 0}
          subtitle="Mês Atual"
          secondaryMetric={kpis ? formatPercent(kpis.acceptanceRate, 1) : '0%'}
          icon={<Target size={18} weight="bold" />}
          color="#4ADE80"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Leads Expirados"
          value={kpis?.leadsExpired ?? 0}
          subtitle="Mês Atual"
          icon={<ClockCounterClockwise size={18} weight="bold" />}
          color="#F59E0B"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Leads Pendentes"
          value={kpis?.leadsPending ?? 0}
          subtitle="Mês Atual"
          icon={<ClockCounterClockwise size={18} weight="bold" />}
          color="#A78BFA"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Vendas"
          value={kpis?.salesThisMonth ?? 0}
          subtitle={kpis && kpis.monthlyGoalPercentage > 0 ? `${formatPercent(kpis.monthlyGoalPercentage, 1)} da meta` : 'Mês Atual'}
          icon={<Handshake size={18} weight="bold" />}
          color="#FF7A18"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Comissão Prevista"
          value={kpis ? formatBRL(kpis.expectedCommission) : formatBRL(0)}
          subtitle="Pago + Pendente"
          icon={<CurrencyDollar size={18} weight="bold" />}
          color="#C084FC"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Conversão"
          value={kpis ? formatPercent(kpis.conversionRate, 1) : formatPercent(0)}
          subtitle="Lead → Venda"
          secondaryMetric={
            kpis && kpis.conversionRateVariation !== 0 ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {kpis.conversionRateVariation > 0 ? <TrendUp size={12} weight="bold" /> : null}
                {formatPercent(Math.abs(kpis.conversionRateVariation), 1)}
              </span>
            ) : null
          }
          icon={<Wallet size={18} weight="bold" />}
          color="#38BDF8"
          sparklineData={sparklineData}
          loading={loading}
        />
      </DashboardMetricGrid>

      {/* Row 1b: Funnel Relationship KPIs (LEAD/VISITA/DOC/APROVADO/FECHAMENTO/VENDA) */}
      <Row gutter={16}>
        <Col xs={24}>
          <DashboardSection
            title="Relações do Funil"
            extra={(
              <Tooltip title="Relação: X para 1.">
                <Info size={16} weight="bold" aria-label="Como funciona a relação do funil" />
              </Tooltip>
            )}
            loading={funnelRelationshipsLoading}
            isEmpty={!funnelRelationshipsLoading && !funnelRelationships?.kpis?.length}
            emptyText="Nenhum dado de relação disponível."
          >
            <DashboardFunnelRelationshipGrid kpis={funnelRelationships?.kpis ?? []} />
          </DashboardSection>
        </Col>
      </Row>

      {/* Row 2: Sales Funnel (60%) + Performance Cards (40%) */}
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <DashboardSection
            title="Meu Funil de Vendas"
            loading={loading}
            isEmpty={!loading && !leadFunnel?.length}
            emptyText="Nenhum dado de funil disponível."
          >
            <DashboardFunnel
              stages={leadFunnel ?? []}
              stageColors={BROKER_FUNNEL_STAGE_COLORS}
              showSummary
              funnelSummary={funnelSummary}
            />
          </DashboardSection>
        </Col>
        <Col xs={24} md={10}>
          <DashboardSection title="Minha Performance" loading={loading}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* Performance Card 1: Average Ticket */}
              <div style={performanceCardStyle('96, 165, 250')}>
                <div>
                  <div style={performanceTitleStyle}>💰 Ticket Médio</div>
                </div>
                <div style={performanceValueStyle}>
                  {performance ? formatBRL(performance.averageTicket) : formatBRL(0)}
                </div>
              </div>

              {/* Performance Card 2: Approval Rate */}
              <div style={performanceCardStyle('74, 222, 128')}>
                <div>
                  <div style={performanceTitleStyle}>🎯 Taxa de Aprovação</div>
                  <div style={performanceDescriptionStyle}>Financiamento → Venda</div>
                </div>
                <div style={performanceValueStyle}>
                  {performance ? formatPercent(performance.approvalRate, 1) : '0%'}
                </div>
              </div>

              {/* Performance Card 3: Average Conversion Time */}
              <div style={performanceCardStyle('249, 115, 22')}>
                <div>
                  <div style={performanceTitleStyle}>⚡ Tempo Médio</div>
                  <div style={performanceDescriptionStyle}>Lead → Venda</div>
                </div>
                <div style={performanceValueStyle}>
                  {performance ? `${performance.averageConversionTimeDays.toFixed(0)} dias` : '-- dias'}
                </div>
              </div>

              {/* Performance Card 4: Monthly Goal */}
              <div style={performanceCardStyle('168, 85, 247')}>
                <div>
                  <div style={performanceTitleStyle}>📈 Meta Mensal</div>
                  {performance && performance.monthlyGoalProgress > 0 && (
                    <div style={performanceDescriptionStyle}>
                      {formatPercent(performance.monthlyGoalProgress, 1)} da meta
                    </div>
                  )}
                </div>
                <div style={performanceValueStyle}>
                  {performance?.monthlySalesCount ?? 0} vendas
                </div>
              </div>
            </div>
          </DashboardSection>
        </Col>
      </Row>

      {/* Row 3: Lead Source Donut + Monthly Sales + Priorities */}
      <Row gutter={16}>
        <Col xs={24} md={8}>
          <DashboardSection
            title="Leads por Origem"
            loading={loading}
            isEmpty={!loading && !leadSourceChartData.length}
            emptyText="Nenhum dado de origem disponível."
          >
            <DashboardDonutChart data={leadSourceChartData} emptyText="Nenhum dado de origem disponível" />
          </DashboardSection>
        </Col>
        <Col xs={24} md={8}>
          <DashboardSection
            title="Evolução de Vendas Mensais"
            loading={loading}
            isEmpty={!loading && !monthlySalesTrend?.length}
            emptyText="Nenhum dado de vendas disponível."
          >
            <DashboardTrendChart
              data={monthlySalesTrend ?? []}
              color="#4ADE80"
              valueFormatter={(value) => value.toString()}
              showLabels={true}
            />
          </DashboardSection>
        </Col>
        <Col xs={24} md={8}>
          <DashboardSection title="Minhas Prioridades" loading={loading}>
            {priorities && priorities.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {priorities.map((priority, index) => (
                  <div
                    key={index}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      background: 'rgba(239, 68, 68, 0.05)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      cursor: 'pointer',
                      transition: 'background 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                    onClick={() => navigate(getPriorityNavigationPath(priority.navigationPath))}
                  >
                    <span style={{ fontSize: 20 }}>{priority.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: isDark ? '#E6ECFF' : '#1e293b' }}>{priority.label}</div>
                    </div>
                    <ArrowRight size={16} weight="bold" color={isDark ? '#6B7599' : '#64748b'} />
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  padding: 24,
                  textAlign: 'center',
                  color: isDark ? '#6B7599' : '#64748b',
                  fontSize: 13,
                }}
              >
                Tudo em dia. ✅
              </div>
            )}
          </DashboardSection>
        </Col>
      </Row>
    </div>
  )
}

export default BrokerDashboardV1
