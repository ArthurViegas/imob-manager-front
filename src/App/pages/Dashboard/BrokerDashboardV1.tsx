import React, { useMemo, useEffect, useCallback, useState } from 'react'
import { Row, Col, Alert, Button, Table, Tag, Tooltip } from 'antd'
import {
  UsersThree,
  Handshake,
  CurrencyDollar,
  Wallet,
  Target,
  ArrowsClockwise,
  TrendUp,
  Warning,
  FileText,
  Bank,
  PencilSimple,
  ArrowRight,
  Info,
} from '@phosphor-icons/react'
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

// Lead Status labels mapping for donut chart
const LEAD_STATUS_LABELS: Record<string, string> = {
  New: 'Novo',
  AwaitingAcceptance: 'Aguardando Aceitação',
  Accepted: 'Aceito',
  Contacted: 'Contatado',
  VisitScheduled: 'Visita Agendada',
  ProposalSent: 'Proposta Enviada',
  UnderAnalysis: 'Em Análise',
  FinancingApproved: 'Financiamento Aprovado',
  InSalesProcess: 'Em Processo de Venda',
  Lost: 'Perdido',
  AwaitingManagerReview: 'Aguardando Revisão',
  Converted: 'Convertido',
}

const BrokerDashboardV1: React.FC = () => {
  const [filters, setFilters] = useState(createDefaultAnalyticsDashboardFilters)
  const { data, loading, error, refresh } = useBrokerDashboard(filters)
  const { data: funnelRelationships, loading: funnelRelationshipsLoading, refresh: refreshFunnelRelationships } = useFunnelRelationshipAnalytics(filters)
  const { setControls } = useHeaderControls()
  const { mode } = useThemeMode()
  const { isMobile } = useBreakpoint()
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
  const leadStatusDistribution = data?.leadStatusDistribution
  const monthlySalesTrend = data?.monthlySalesTrend
  const priorities = data?.priorities
  const recentSales = data?.recentSales

  // Transform lead status distribution for donut chart
  const leadStatusChartData = useMemo(() => {
    if (!leadStatusDistribution?.length) return []
    return leadStatusDistribution.map((item) => ({
      name: LEAD_STATUS_LABELS[item.category] ?? item.category,
      value: item.count,
    }))
  }, [leadStatusDistribution])

  // Mock sparkline data for KPI cards (decorative)
  const sparklineData = [10, 15, 12, 18, 14, 20, 16, 22, 19, 25]

  // Recent sales table columns
  const recentSalesColumns = [
    {
      title: 'Cliente',
      dataIndex: 'customerName',
      key: 'customerName',
      width: '25%',
    },
    {
      title: 'Imóvel',
      dataIndex: 'propertyName',
      key: 'propertyName',
      width: '25%',
    },
    {
      title: 'Valor da Venda',
      dataIndex: 'saleValue',
      key: 'saleValue',
      width: '15%',
      render: (value: number) => formatBRL(value),
    },
    {
      title: 'Comissão',
      dataIndex: 'commission',
      key: 'commission',
      width: '15%',
      render: (value: number) => formatBRL(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '10%',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          Created: 'default',
          ContractPreparation: 'processing',
          ContractSigned: 'warning',
          AwaitingCommission: 'warning',
          Completed: 'success',
          Cancelled: 'error',
        }
        return <Tag color={colorMap[status] || 'default'}>{status}</Tag>
      },
    },
    {
      title: 'Data',
      dataIndex: 'saleDate',
      key: 'saleDate',
      width: '10%',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
  ]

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
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Performance Card 1: Average Ticket */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 8,
                  background: 'rgba(96, 165, 250, 0.1)',
                  border: '1px solid rgba(96, 165, 250, 0.2)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 600, color: isDark ? '#6B7599' : '#64748b', marginBottom: 4, textTransform: 'uppercase' }}>
                  💰 Ticket Médio
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: isDark ? '#E6ECFF' : '#1e293b' }}>
                  {performance ? formatBRL(performance.averageTicket) : formatBRL(0)}
                </div>
              </div>

              {/* Performance Card 2: Approval Rate */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 8,
                  background: 'rgba(74, 222, 128, 0.1)',
                  border: '1px solid rgba(74, 222, 128, 0.2)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 600, color: isDark ? '#6B7599' : '#64748b', marginBottom: 4, textTransform: 'uppercase' }}>
                  🎯 Taxa de Aprovação
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: isDark ? '#E6ECFF' : '#1e293b' }}>
                  {performance ? formatPercent(performance.approvalRate, 1) : '0%'}
                </div>
                <div style={{ fontSize: 11, color: isDark ? '#6B7599' : '#64748b', marginTop: 2 }}>Financiamento → Venda</div>
              </div>

              {/* Performance Card 3: Average Conversion Time */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 8,
                  background: 'rgba(249, 115, 22, 0.1)',
                  border: '1px solid rgba(249, 115, 22, 0.2)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 600, color: isDark ? '#6B7599' : '#64748b', marginBottom: 4, textTransform: 'uppercase' }}>
                  ⚡ Tempo Médio de Conversão
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: isDark ? '#E6ECFF' : '#1e293b' }}>
                  {performance ? `${performance.averageConversionTimeDays.toFixed(0)} dias` : '-- dias'}
                </div>
                <div style={{ fontSize: 11, color: isDark ? '#6B7599' : '#64748b', marginTop: 2 }}>Lead → Venda</div>
              </div>

              {/* Performance Card 4: Monthly Goal */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 8,
                  background: 'rgba(168, 85, 247, 0.1)',
                  border: '1px solid rgba(168, 85, 247, 0.2)',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 600, color: isDark ? '#6B7599' : '#64748b', marginBottom: 4, textTransform: 'uppercase' }}>
                  📈 Meta Mensal
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: isDark ? '#E6ECFF' : '#1e293b' }}>
                  {performance?.monthlySalesCount ?? 0} vendas
                </div>
                {performance && performance.monthlyGoalProgress > 0 && (
                  <div style={{ fontSize: 11, color: isDark ? '#6B7599' : '#64748b', marginTop: 2 }}>
                    {formatPercent(performance.monthlyGoalProgress, 1)} da meta
                  </div>
                )}
              </div>
            </div>
          </DashboardSection>
        </Col>
      </Row>

      {/* Row 3: Lead Status Donut + Monthly Sales + Priorities */}
      <Row gutter={16}>
        <Col xs={24} md={8}>
          <DashboardSection
            title="Meus Leads por Status"
            loading={loading}
            isEmpty={!loading && !leadStatusChartData.length}
            emptyText="Nenhum dado de status disponível."
          >
            <DashboardDonutChart data={leadStatusChartData} emptyText="Nenhum dado de status disponível" />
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
                    onClick={() => {
                      // Navigate to the priority's path
                      window.location.href = priority.navigationPath
                    }}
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

      {/* Row 4: Recent Sales */}
      <Row gutter={16}>
        <Col xs={24}>
          <DashboardSection
            title="Vendas Recentes"
            loading={loading}
            isEmpty={!loading && !recentSales?.length}
            emptyText="Nenhuma venda recente."
            extra={
              <Button type="link" size="small" icon={<ArrowRight size={14} weight="bold" />}>
                Ver todas as vendas
              </Button>
            }
          >
            <Table
              columns={recentSalesColumns}
              dataSource={recentSales}
              rowKey="saleId"
              pagination={false}
              size="small"
              scroll={{ x: 800 }}
            />
          </DashboardSection>
        </Col>
      </Row>
    </div>
  )
}

export default BrokerDashboardV1
