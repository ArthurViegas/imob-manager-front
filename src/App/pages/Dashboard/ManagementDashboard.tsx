import React, { useMemo, useEffect, useCallback, useState } from 'react'
import { Row, Col, Alert, Button, Tooltip } from 'antd'
import {
  UsersThree,
  Handshake,
  CurrencyDollar,
  Wallet,
  Target,
  ArrowsClockwise,
  Info,
  ClockCounterClockwise,
} from '@phosphor-icons/react'
import {
  AnalyticsDashboardFilters,
  createDefaultAnalyticsDashboardFilters,
  DashboardSection,
  DashboardMetricGrid,
  DashboardMetricCard,
  DashboardFunnel,
  DashboardFunnelRelationshipGrid,
  DashboardDonutChart,
  DashboardCommercialPerformance,
  DashboardBrokerPodium,
  DashboardTrendChart,
} from '../../components/dashboard'
import { useManagementDashboard } from '../../../hooks/useManagementDashboard'
import { useFunnelRelationshipAnalytics } from '../../../hooks/useFunnelRelationshipAnalytics'
import { formatBRL, formatPercent } from '../../common/helpers'
import { useSetHeaderControls } from '../../../contexts/HeaderControlsContext'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import { getBrokers } from '../../../services/userService'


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
  Manual: 'Desconhecido',
}


const ManagementDashboard: React.FC = () => {
  const { user } = useAuth()
  const isAdmin = user?.profileType === ProfileType.ADMIN || user?.profileType === ProfileType.REGIONAL_MASTER
  const [filters, setFilters] = useState(createDefaultAnalyticsDashboardFilters)
  const [brokerOptions, setBrokerOptions] = useState<Array<{ label: string; value: string }>>([])
  const [brokerOptionsLoading, setBrokerOptionsLoading] = useState(false)
  const { data, loading, error, refresh } = useManagementDashboard(filters)
  const { data: funnelRelationships, loading: funnelRelationshipsLoading, refresh: refreshFunnelRelationships } = useFunnelRelationshipAnalytics(filters)
  const setControls = useSetHeaderControls()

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

  useEffect(() => {
    if (!isAdmin) {
      setBrokerOptions([])
      return
    }

    let active = true
    setBrokerOptionsLoading(true)

    getBrokers()
      .then((brokers) => {
        if (!active) return
        setBrokerOptions(
          brokers
            .map((broker) => ({ label: broker.name, value: broker.id }))
            .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR')),
        )
      })
      .catch(() => {
        if (active) setBrokerOptions([])
      })
      .finally(() => {
        if (active) setBrokerOptionsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isAdmin])

  const kpis = data?.kpIs
  const corporateFunnel = data?.corporateFunnel
  const leadSourceDistribution = data?.leadSourceDistribution
  const trends = data?.trends
  const brokerRanking = data?.brokerRanking ?? []

  // Transform lead source distribution for donut chart
  const leadSourceChartData = useMemo(() => {
    if (!leadSourceDistribution?.length) return []
    return leadSourceDistribution.map((item) => ({
      name: LEAD_SOURCE_LABELS[item.category] ?? item.category,
      value: item.count,
    }))
  }, [leadSourceDistribution])

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && <Alert type="error" message={error} showIcon />}

      <AnalyticsDashboardFilters
        filters={filters}
        onFiltersChange={setFilters}
        isAdmin={isAdmin}
        brokerOptions={brokerOptions}
        brokerOptionsLoading={brokerOptionsLoading}
      />

      {/* Row 1: KPI Metric Cards */}
      <DashboardMetricGrid>
        <DashboardMetricCard
          title="Leads Recebidos"
          value={kpis?.leadsAccepted ?? 0}
          secondaryMetric={`${kpis?.leadsReceivedThisMonth ?? kpis?.leadsThisMonth ?? 0} recebidos`}
          icon={<UsersThree size={18} weight="bold" />}
          color="#60A5FA"
          loading={loading}
        />
        <DashboardMetricCard
          title="Visitas"
          value={kpis?.visitsThisMonth ?? 0}
          icon={<Target size={18} weight="bold" />}
          color="#4ADE80"
          loading={loading}
        />
        <DashboardMetricCard
          title="Documentação"
          value={kpis?.documentsThisMonth ?? 0}
          icon={<Target size={18} weight="bold" />}
          color="#F59E0B"
          loading={loading}
        />
        <DashboardMetricCard
          title="Aprovados"
          value={kpis?.approvedThisMonth ?? 0}
          icon={<Target size={18} weight="bold" />}
          color="#8B5CF6"
          loading={loading}
        />
        <DashboardMetricCard
          title="Fechamentos"
          value={kpis?.closingsThisMonth ?? 0}
          icon={<Handshake size={18} weight="bold" />}
          color="#14B8A6"
          loading={loading}
        />
        <DashboardMetricCard
          title="Leads Expirados"
          value={kpis?.leadsExpired ?? 0}
          icon={<ClockCounterClockwise size={18} weight="bold" />}
          color="#F59E0B"
          loading={loading}
        />
        <DashboardMetricCard
          title="Leads Pendentes"
          value={kpis?.leadsPending ?? 0}
          icon={<ClockCounterClockwise size={18} weight="bold" />}
          color="#A78BFA"
          loading={loading}
        />
        <DashboardMetricCard
          title="Vendas"
          value={kpis?.salesThisMonth ?? 0}
          icon={<Handshake size={18} weight="bold" />}
          color="#FF7A18"
          loading={loading}
        />
        <DashboardMetricCard
          title="VGV"
          value={kpis ? formatBRL(kpis.vgvThisMonth) : formatBRL(0)}
          icon={<CurrencyDollar size={18} weight="bold" />}
          color="#C084FC"
          loading={loading}
        />
        <DashboardMetricCard
          title="Conversão"
          value={kpis ? formatPercent(kpis.conversionRate, 1) : formatPercent(0)}
          subtitle="Lead → Venda"
          icon={<Wallet size={18} weight="bold" />}
          color="#38BDF8"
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

      {/* Row 2: Corporate Funnel + Commercial Performance */}
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <DashboardSection
            title="Funil Comercial"
            loading={loading}
            isEmpty={!loading && !corporateFunnel?.length}
            emptyText="Nenhum dado de funil disponível."
          >
            <DashboardFunnel
              stages={corporateFunnel ?? []}
              stageColors={CORPORATE_FUNNEL_STAGE_COLORS}
              showSummary
              funnelSummary={data?.funnelSummary}
              cacheUpdatedAt={data?.corporateFunnelCache?.updatedAt}
            />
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
