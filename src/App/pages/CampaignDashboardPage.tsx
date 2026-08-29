import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import { Alert, Button, Spin } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { useAuth } from '../../contexts/AuthContext'
import { getCampaignDashboardOverview, getCampaignLeadDetails } from '../../services/campaignDashboardService'
import type { CampaignDashboardFilters } from '../../types/campaignDashboard'
import { ProfileType } from '../../types/auth'
import { PageHeader } from '../components/management'
import CampaignDashboardHeader from '../components/dashboards/CampaignDashboard/CampaignDashboardHeader'
import CampaignDashboardKPIGrid from '../components/dashboards/CampaignDashboard/CampaignDashboardKPIGrid'
import CampaignMetricsTable from '../components/dashboards/CampaignDashboard/CampaignMetricsTable'
import AdSetMetricsTable from '../components/dashboards/CampaignDashboard/AdSetMetricsTable'
import AdMetricsTable from '../components/dashboards/CampaignDashboard/AdMetricsTable'
import CampaignLeadDetailsTable from '../components/dashboards/CampaignDashboard/CampaignLeadDetailsTable'

const DEFAULT_FILTERS: CampaignDashboardFilters = {
  startDate: null,
  endDate: null,
  campaignName: '',
  adSetName: '',
  adName: '',
}

const CampaignDashboardPage: React.FC = () => {
  const { user, authenticated } = useAuth()

  if (!authenticated || user?.profileType !== ProfileType.ADMIN) {
    return <Navigate to="/" replace />
  }

  const [pendingFilters, setPendingFilters] = useState<CampaignDashboardFilters>({
    ...DEFAULT_FILTERS,
    organizationId: user?.organizationId || '',
  })
  const [appliedFilters, setAppliedFilters] = useState<CampaignDashboardFilters>({
    ...DEFAULT_FILTERS,
    organizationId: user?.organizationId || '',
  })

  const [leadDetailsPage, setLeadDetailsPage] = useState({ page: 1, pageSize: 20 })

  const {
    data,
    isLoading,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: [
      'campaign-dashboard',
      appliedFilters.startDate,
      appliedFilters.endDate,
      appliedFilters.campaignName,
      appliedFilters.adSetName,
      appliedFilters.adName,
      user?.organizationId,
    ],
    queryFn: () =>
      getCampaignDashboardOverview(appliedFilters),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
    retryDelay: 1000,
    enabled: !!authenticated && !!user?.organizationId,
  })

  const {
    data: leadDetails,
    isLoading: leadDetailsLoading,
  } = useQuery({
    queryKey: [
      'campaign-dashboard-leads',
      appliedFilters.startDate,
      appliedFilters.endDate,
      appliedFilters.campaignName,
      appliedFilters.adSetName,
      appliedFilters.adName,
      leadDetailsPage.page,
      leadDetailsPage.pageSize,
      user?.organizationId,
    ],
    queryFn: () =>
      getCampaignLeadDetails(
        appliedFilters,
        leadDetailsPage.page,
        leadDetailsPage.pageSize
      ),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
    retryDelay: 1000,
    enabled: !!authenticated && !!user?.organizationId,
  })

  const handleSearch = () => {
    setAppliedFilters(pendingFilters)
    setLeadDetailsPage({ page: 1, pageSize: 20 })
  }

  const handleClear = () => {
    const reset = { ...DEFAULT_FILTERS, organizationId: user?.organizationId || '' }
    setPendingFilters(reset)
    setAppliedFilters(reset)
    setLeadDetailsPage({ page: 1, pageSize: 20 })
  }

  const handlePageChange = (page: number, pageSize: number) => {
    setLeadDetailsPage({ page, pageSize })
  }

  if (isLoading) {
    return (
      <div style={{ padding: 24, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" tip="Carregando dashboard..." />
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <Alert
          type="error"
          message="Erro ao carregar dashboard"
          description={error instanceof Error ? error.message : 'Erro desconhecido'}
          showIcon
        />
      </div>
    )
  }

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title="Dashboard de Campanhas"
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => refetch()} loading={isFetching}>
            Atualizar
          </Button>
        }
      />

      <CampaignDashboardHeader
        pendingFilters={pendingFilters}
        onPendingFiltersChange={setPendingFilters}
        onSearch={handleSearch}
        onClear={handleClear}
        loading={isFetching}
      />

      {data && (
        <CampaignDashboardKPIGrid
          kpis={data.kpis}
          loading={isFetching}
        />
      )}

      {data && (
        <CampaignMetricsTable
          items={data.campaignAggregation}
          loading={isFetching}
          description={data.chartDescriptions?.campaignAggregation}
        />
      )}

      {data && (
        <AdSetMetricsTable
          items={data.adSetAggregation}
          loading={isFetching}
          description={data.chartDescriptions?.adSetAggregation}
        />
      )}

      {data && (
        <AdMetricsTable
          items={data.adAggregation}
          loading={isFetching}
          description={data.chartDescriptions?.adAggregation}
        />
      )}

      <CampaignLeadDetailsTable
        data={leadDetails || null}
        loading={leadDetailsLoading || isFetching}
        onPageChange={handlePageChange}
        description={data?.chartDescriptions?.leads}
      />
    </div>
  )
}

export default CampaignDashboardPage
