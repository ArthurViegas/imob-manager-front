import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Alert, Spin } from 'antd'
import { useAuth } from '../../contexts/AuthContext'
import {
  getCampaignDashboardBrokers,
  getCampaignLeadDetails,
  getCampaignDashboardOverview,
} from '../../services/campaignDashboardService'
import { getBrokers } from '../../services/userService'
import type { CampaignDashboardFilters, CampaignLeadDetailsPage } from '../../types/campaignDashboard'
import { ProfileType, isAdminEquivalent } from '../../types/auth'
import CampaignDashboardHeader from '../components/dashboards/CampaignDashboard/CampaignDashboardHeader'
import CampaignDashboardKPIGrid from '../components/dashboards/CampaignDashboard/CampaignDashboardKPIGrid'
import CampaignMetricsTable from '../components/dashboards/CampaignDashboard/CampaignMetricsTable'
import AdSetMetricsTable from '../components/dashboards/CampaignDashboard/AdSetMetricsTable'
import AdMetricsTable from '../components/dashboards/CampaignDashboard/AdMetricsTable'

const DEFAULT_FILTERS: CampaignDashboardFilters = {
  startDate: null,
  endDate: null,
  campaignName: '',
  adSetName: '',
  adName: '',
}

const CampaignDashboardPage: React.FC = () => {
  const { user, authenticated } = useAuth()
  const navigate = useNavigate()

  const [pendingFilters, setPendingFilters] = useState<CampaignDashboardFilters>({
    ...DEFAULT_FILTERS,
    organizationId: user?.organizationId || '',
  })
  const [appliedFilters, setAppliedFilters] = useState<CampaignDashboardFilters>({
    ...DEFAULT_FILTERS,
    organizationId: user?.organizationId || '',
  })
  const [expandedMetricKey, setExpandedMetricKey] = useState<string | null>(null)
  const [leadDetailsByKey, setLeadDetailsByKey] = useState<Record<string, CampaignLeadDetailsPage>>({})
  const [loadingDetailsKey, setLoadingDetailsKey] = useState<string | null>(null)

  const serverFilters = useMemo<CampaignDashboardFilters>(() => ({
    startDate: appliedFilters.startDate,
    endDate: appliedFilters.endDate,
    integrationOwnerId: appliedFilters.integrationOwnerId,
    assignedBrokerId: appliedFilters.assignedBrokerId,
    organizationId: appliedFilters.organizationId,
  }), [
    appliedFilters.startDate,
    appliedFilters.endDate,
    appliedFilters.integrationOwnerId,
    appliedFilters.assignedBrokerId,
    appliedFilters.organizationId,
  ])

  const {
    data,
    isLoading,
    error,
    isFetching,
  } = useQuery({
    queryKey: [
      'campaign-dashboard',
      appliedFilters.startDate,
      appliedFilters.endDate,
      appliedFilters.integrationOwnerId,
      appliedFilters.assignedBrokerId,
      user?.organizationId,
    ],
    queryFn: () => getCampaignDashboardOverview(serverFilters),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
    retryDelay: 1000,
    enabled: !!authenticated && !!user?.organizationId,
  })

  const { data: integrationOptions = [] } = useQuery({
    queryKey: ['campaign-dashboard-brokers', user?.organizationId],
    queryFn: getCampaignDashboardBrokers,
    staleTime: 5 * 60 * 1000,
    enabled: !!authenticated
      && isAdminEquivalent(user?.profileType)
      && !!user?.organizationId,
  })

  const { data: brokerOptions = [] } = useQuery({
    queryKey: ['campaign-dashboard-assigned-brokers', user?.organizationId],
    queryFn: getBrokers,
    staleTime: 5 * 60 * 1000,
    enabled: !!authenticated
      && isAdminEquivalent(user?.profileType)
      && !!user?.organizationId,
    select: (users) => users.map((userItem) => ({ id: userItem.id, name: userItem.name })),
  })

  useEffect(() => {
    const debounce = window.setTimeout(() => {
      setAppliedFilters(pendingFilters)
    }, 350)

    return () => window.clearTimeout(debounce)
  }, [pendingFilters])

  const filteredAggregations = useMemo(() => {
    const campaignFilter = (appliedFilters.campaignName ?? '').trim().toLocaleLowerCase()
    const adSetFilter = (appliedFilters.adSetName ?? '').trim().toLocaleLowerCase()
    const adFilter = (appliedFilters.adName ?? '').trim().toLocaleLowerCase()
    const includesFilter = (value: string, filter: string) => (
      !filter || value.toLocaleLowerCase().includes(filter)
    )

    return {
      campaigns: data?.campaignAggregation.filter((item) =>
        includesFilter(item.campaignName, campaignFilter)),
      adSets: data?.adSetAggregation.filter((item) =>
        includesFilter(item.campaignName, campaignFilter)
        && includesFilter(item.adSetName, adSetFilter)),
      ads: data?.adAggregation.filter((item) =>
        includesFilter(item.campaignName, campaignFilter)
        && includesFilter(item.adSetName, adSetFilter)
        && includesFilter(item.adName, adFilter)),
    }
  }, [
    data,
    appliedFilters.campaignName,
    appliedFilters.adSetName,
    appliedFilters.adName,
  ])

  const loadLeadDetails = useCallback(async (
    key: string,
    filters: CampaignDashboardFilters,
    page = 1,
    pageSize = 20,
  ) => {
    setLoadingDetailsKey(key)
    try {
      const details = await getCampaignLeadDetails(filters, page, pageSize)
      setLeadDetailsByKey((current) => ({ ...current, [key]: details }))
    } finally {
      setLoadingDetailsKey(null)
    }
  }, [])

  const handleToggleMetricDetails = useCallback((key: string, filters: CampaignDashboardFilters) => {
    if (expandedMetricKey === key) {
      setExpandedMetricKey(null)
      return
    }

    setExpandedMetricKey(key)
    void loadLeadDetails(key, filters)
  }, [expandedMetricKey, loadLeadDetails])

  const handleMetricDetailsPageChange = useCallback((
    filters: CampaignDashboardFilters,
    page: number,
    pageSize: number,
  ) => {
    const key = filters.adName
      ? `ad:${filters.campaignName}:${filters.adSetName}:${filters.adName}`
      : filters.adSetName
        ? `adset:${filters.campaignName}:${filters.adSetName}`
        : `campaign:${filters.campaignName}`
    void loadLeadDetails(key, filters, page, pageSize)
  }, [loadLeadDetails])

  const handleOpenLeadInKanban = useCallback((leadId: string) => {
    navigate('/leads/kanban', { state: { focusLeadId: leadId } })
  }, [navigate])

  if (!authenticated || !user) {
    return null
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
      <CampaignDashboardHeader
        pendingFilters={pendingFilters}
        onPendingFiltersChange={setPendingFilters}
        integrationOptions={integrationOptions}
        brokerOptions={brokerOptions}
        showBrokerFilter={(user?.profileType === ProfileType.ADMIN || user?.profileType === ProfileType.REGIONAL_MASTER)}
      />

      {data && (
        <CampaignDashboardKPIGrid
          kpis={data.kpis}
          loading={isFetching}
        />
      )}

      {data && (
        <CampaignMetricsTable
          items={filteredAggregations.campaigns ?? []}
          loading={isFetching}
          description={data.chartDescriptions?.campaignAggregation}
          filters={serverFilters}
          expandedKey={expandedMetricKey}
          details={expandedMetricKey?.startsWith('campaign:') ? leadDetailsByKey[expandedMetricKey] : null}
          detailsLoading={loadingDetailsKey === expandedMetricKey}
          onToggleDetails={handleToggleMetricDetails}
          onDetailsPageChange={handleMetricDetailsPageChange}
          onOpenLeadInKanban={handleOpenLeadInKanban}
        />
      )}

      {data && (
        <AdSetMetricsTable
          items={filteredAggregations.adSets ?? []}
          loading={isFetching}
          description={data.chartDescriptions?.adSetAggregation}
          filters={serverFilters}
          expandedKey={expandedMetricKey}
          details={expandedMetricKey?.startsWith('adset:') ? leadDetailsByKey[expandedMetricKey] : null}
          detailsLoading={loadingDetailsKey === expandedMetricKey}
          onToggleDetails={handleToggleMetricDetails}
          onDetailsPageChange={handleMetricDetailsPageChange}
          onOpenLeadInKanban={handleOpenLeadInKanban}
        />
      )}

      {data && (
        <AdMetricsTable
          items={filteredAggregations.ads ?? []}
          loading={isFetching}
          description={data.chartDescriptions?.adAggregation}
          filters={serverFilters}
          expandedKey={expandedMetricKey}
          details={expandedMetricKey?.startsWith('ad:') ? leadDetailsByKey[expandedMetricKey] : null}
          detailsLoading={loadingDetailsKey === expandedMetricKey}
          onToggleDetails={handleToggleMetricDetails}
          onDetailsPageChange={handleMetricDetailsPageChange}
          onOpenLeadInKanban={handleOpenLeadInKanban}
        />
      )}

    </div>
  )
}

export default CampaignDashboardPage
