import React, { useMemo, useEffect } from 'react'
import { Row, Col, Alert, Button } from 'antd'
import {
  UsersThree,
  Handshake,
  CurrencyDollar,
  Wallet,
  Target,
  ArrowsClockwise,
} from '@phosphor-icons/react'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import {
  DashboardSection,
  DashboardMetricGrid,
  DashboardMetricCard,
  DashboardFunnel,
  DashboardDonutChart,
  DashboardCommercialPerformance,
  DashboardBrokerPodium,
  DashboardTrendChart,
} from '../../components/dashboard'
import { useManagementDashboard } from '../../../hooks/useManagementDashboard'
import { formatBRL, formatPercent } from '../../common/helpers'
import type { BrokerRanking, CategoryDistribution } from '../../../services/dashboardService'
import { useHeaderControls } from '../../../contexts/HeaderControlsContext'

dayjs.locale('pt-br')


// Corporate Funnel stage labels mapping - maps backend stage names to Portuguese labels
const CORPORATE_FUNNEL_STAGE_LABELS: Record<string, string> = {
  NewLead: 'Novo Lead',
  AcceptedLead: 'Lead Aceito',
  Docs: 'Docs',
  Analysis: 'Análise',
  Approved: 'Aprovado',
  ContractSigned: 'Contrato Assinado',
  Sold: 'Vendidos',
}

// Corporate Funnel stage colors - Lead stages (1-5) use blue/green palette, Sales stages (6-7) use teal/emerald palette
const CORPORATE_FUNNEL_STAGE_COLORS: Record<string, string> = {
  NewLead: '#3B82F6',           // Blue
  AcceptedLead: '#22C55E',      // Green
  Docs: '#F59E0B',              // Orange/Yellow
  Analysis: '#EF4444',         // Red/Orange
  Approved: '#8B5CF6',          // Purple
  ContractSigned: '#14B8A6',   // Teal (Sales stage)
  Sold: '#10B981',              // Emerald (Sales stage)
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
}


const ManagementDashboard: React.FC = () => {
  const { data, loading, error, refresh } = useManagementDashboard()
  const { setControls } = useHeaderControls()

  const periodLabel = useMemo(() => `Mês Atual · ${dayjs().format('MMMM [de] YYYY')}`, [])

  // Set header controls on mount, clear on unmount
  useEffect(() => {
    const refreshButton = (
      <Button
        icon={<ArrowsClockwise size={16} />}
        onClick={refresh}
        loading={loading}
        size="middle"
      >
        Atualizar
      </Button>
    )

    setControls({ refreshButton })

    return () => setControls({})
  }, [refresh, loading, setControls])

  const kpis = data?.kpIs
  const corporateFunnel = data?.corporateFunnel
  const leadSourceDistribution = data?.leadSourceDistribution
  const trends = data?.trends
  const brokerRanking = data?.brokerRanking ?? []

  // Calculate leads accepted from funnel data (AcceptedLead stage)
  const leadsAccepted = corporateFunnel?.find((s) => s.stage === 'AcceptedLead')?.count ?? 0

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

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && <Alert type="error" message={error} showIcon />}

      {/* Row 1: KPI Metric Cards */}
      <DashboardMetricGrid>
        <DashboardMetricCard
          title="Leads Recebidos"
          value={kpis?.leadsThisMonth ?? 0}
          subtitle="Mês Atual"
          secondaryMetric={`${kpis?.leadsToday ?? 0} hoje`}
          icon={<UsersThree size={18} weight="bold" />}
          color="#60A5FA"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Leads Aceitos"
          value={leadsAccepted}
          subtitle="Mês Atual"
          icon={<Target size={18} weight="bold" />}
          color="#4ADE80"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Vendas"
          value={kpis?.salesThisMonth ?? 0}
          subtitle="Mês Atual"
          icon={<Handshake size={18} weight="bold" />}
          color="#FF7A18"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="VGV"
          value={kpis ? formatBRL(kpis.vgvThisMonth) : formatBRL(0)}
          subtitle="Mês Atual"
          icon={<CurrencyDollar size={18} weight="bold" />}
          color="#C084FC"
          sparklineData={sparklineData}
          loading={loading}
        />
        <DashboardMetricCard
          title="Conversão"
          value={kpis ? formatPercent(kpis.conversionRate, 1) : formatPercent(0)}
          subtitle="Lead → Venda"
          icon={<Wallet size={18} weight="bold" />}
          color="#38BDF8"
          sparklineData={sparklineData}
          loading={loading}
        />
      </DashboardMetricGrid>

      {/* Row 2: Corporate Funnel + Commercial Performance */}
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <DashboardSection
            title="Funil Comercial"
            loading={loading}
            isEmpty={!loading && !corporateFunnel?.length}
            emptyText="Nenhum dado de funil disponível."
          >
            <DashboardFunnel stages={corporateFunnel ?? []} stageLabels={CORPORATE_FUNNEL_STAGE_LABELS} stageColors={CORPORATE_FUNNEL_STAGE_COLORS} showSummary funnelSummary={data?.funnelSummary} />
          </DashboardSection>
        </Col>
        <Col xs={24} md={10}>
          <DashboardSection title="Performance Comercial" loading={loading}>
            <DashboardCommercialPerformance
              salesThisMonth={kpis?.salesThisMonth}
              vgvThisMonth={kpis?.vgvThisMonth}
              conversionRate={kpis?.conversionRate}
              loading={loading}
            />
          </DashboardSection>
        </Col>
      </Row>

      {/* Row 3: Three equal cards - Leads by Origin, Sales by Month, Top Brokers */}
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
            title="Vendas Mensais"
            loading={loading}
            isEmpty={!loading && !trends?.salesByMonth?.length}
            emptyText="Nenhum dado de vendas disponível."
          >
            <DashboardTrendChart
              data={trends?.salesByMonth ?? []}
              color="#4ADE80"
              valueFormatter={formatBRL}
              showLabels={true}
            />
          </DashboardSection>
        </Col>
        <Col xs={24} md={8}>
          <DashboardSection
            title="Top Corretores"
            loading={loading}
            isEmpty={!loading && !brokerRanking.length}
            emptyText="Nenhum ranking de corretores disponível."
          >
            <DashboardBrokerPodium brokers={brokerRanking} loading={loading} />
          </DashboardSection>
        </Col>
      </Row>
    </div>
  )
}

export default ManagementDashboard
