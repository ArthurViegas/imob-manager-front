import React from 'react'
import { Row, Col, theme } from 'antd'
import { ChartBar, Users, CheckCircle, XCircle, TrendUp } from '@phosphor-icons/react'
import DashboardMetricCard from '../../dashboard/DashboardMetricCard'
import type { CampaignDashboardKPI } from '../../../../types/campaignDashboard'

export interface CampaignDashboardKPIGridProps {
  kpis: CampaignDashboardKPI | null
  loading?: boolean
}

const CampaignDashboardKPIGrid: React.FC<CampaignDashboardKPIGridProps> = ({ kpis, loading = false }) => {
  const { token } = theme.useToken()

  const formatPercent = (value: number) => `${value.toFixed(1)}%`

  return (
    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
      <Col xs={24} sm={12} lg={{ flex: '1 1 0' }}>
        <DashboardMetricCard
          title="Campanhas"
          value={kpis?.totalCampaigns ?? 0}
          icon={<ChartBar size={20} />}
          color={token.colorPrimary}
          loading={loading}
        />
      </Col>
      <Col xs={24} sm={12} lg={{ flex: '1 1 0' }}>
        <DashboardMetricCard
          title="Conjuntos de Anúncios"
          value={kpis?.totalAdSets ?? 0}
          icon={<ChartBar size={20} />}
          color={token.colorInfo}
          loading={loading}
        />
      </Col>
      <Col xs={24} sm={12} lg={{ flex: '1 1 0' }}>
        <DashboardMetricCard
          title="Anúncios"
          value={kpis?.totalAds ?? 0}
          icon={<ChartBar size={20} />}
          color={token.colorInfo}
          loading={loading}
        />
      </Col>
      <Col xs={24} sm={12} lg={{ flex: '1 1 0' }}>
        <DashboardMetricCard
          title="Total de Leads"
          value={kpis?.totalLeads ?? 0}
          icon={<Users size={20} />}
          color={token.colorTextBase}
          loading={loading}
        />
      </Col>
      <Col xs={24} sm={12} lg={{ flex: '1 1 0' }}>
        <DashboardMetricCard
          title="Convertidos"
          value={kpis?.convertedLeads ?? 0}
          icon={<CheckCircle size={20} />}
          color={token.colorSuccess}
          loading={loading}
        />
      </Col>
      <Col xs={24} sm={12} lg={{ flex: '1 1 0' }}>
        <DashboardMetricCard
          title="Perdidos"
          value={kpis?.lostLeads ?? 0}
          icon={<XCircle size={20} />}
          color={token.colorError}
          loading={loading}
        />
      </Col>
      <Col xs={24} sm={12} lg={{ flex: '1 1 0' }}>
        <DashboardMetricCard
          title="Taxa de Conversão"
          value={formatPercent(kpis?.conversionRate ?? 0)}
          icon={<TrendUp size={20} />}
          color={token.colorWarning}
          loading={loading}
        />
      </Col>
    </Row>
  )
}

export default CampaignDashboardKPIGrid
