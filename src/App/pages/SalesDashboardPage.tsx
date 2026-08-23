/**
 * Página do Dashboard de Vendas
 * 
 * Implementação com:
 * - React Query para cache automático (5 min staleTime, 10 min cacheTime)
 * - Uma única requisição consolidada ao backend
 * - Filtros por período e broker
 * - Componentes reutilizáveis para cada seção
 */

import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import { Alert, Empty, Spin } from 'antd'
import { useAuth } from '../../contexts/AuthContext'
import { getSalesDashboardOverview, getSalesLeadsDemographics } from '../../services/salesDashboardService'
import type { SalesDashboardFilters } from '../../types/salesDashboard'
import { ProfileType } from '../../types/auth'
import SalesDashboardHeader from '../components/dashboards/SalesDashboard/SalesDashboardHeader'
import SalesDashboardKPIGrid from '../components/dashboards/SalesDashboard/SalesDashboardKPIGrid'
import SalesDashboardProgression from '../components/dashboards/SalesDashboard/SalesDashboardProgression'
import SalesDashboardAggregations from '../components/dashboards/SalesDashboard/SalesDashboardAggregations'
import SalesDashboardDistribution from '../components/dashboards/SalesDashboard/SalesDashboardDistribution'
import LeadsDemographicsSection from '../components/dashboards/SalesDashboard/LeadsDemographicsSection'
import SalesDashboardSkeleton from '../components/dashboards/SalesDashboard/SalesDashboardSkeleton'

const SalesDashboardPage: React.FC = () => {
  const { user, authenticated, tenant } = useAuth()

  console.log('[Dashboard] Page loaded - authenticated:', authenticated, 'tenant:', tenant, 'user:', user)

  // Validação de autenticação
  if (!authenticated) {
    return <Navigate to="/login" replace />
  }

  // Estado dos filtros
  const [filters, setFilters] = useState<SalesDashboardFilters>({
    startDate: null,
    endDate: null,
    // Se é BROKER, filtrar apenas dados próprios
    brokerId:
      user?.profileType === ProfileType.BROKER ? user.id : undefined
  })

  // React Query com cache automático para overview
  // - staleTime: 5 minutos (considerar dados frescos)
  // - gcTime: 10 minutos (manter em background)
  // - retry: 2 tentativas automáticas
  // - enabled: só buscar se autenticado
  const { data, isLoading, error, isFetching, refetch } = useQuery({
    queryKey: [
      'dashboard',
      filters.startDate,
      filters.endDate,
      filters.brokerId,
      user?.organizationId
    ],
    queryFn: () =>
      getSalesDashboardOverview({
        startDate: filters.startDate,
        endDate: filters.endDate,
        brokerId: filters.brokerId,
        organizationId: user?.organizationId || ''
      }),
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
    retry: 2,
    retryDelay: 1000,
    enabled: !!authenticated && !!user?.organizationId
  })

  // React Query para dados demográficos de leads
  const { data: demographicsData, isLoading: demographicsLoading } = useQuery({
    queryKey: [
      'dashboard-demographics',
      filters.startDate,
      filters.endDate,
      filters.brokerId,
      user?.organizationId
    ],
    queryFn: () =>
      getSalesLeadsDemographics({
        startDate: filters.startDate,
        endDate: filters.endDate,
        brokerId: filters.brokerId,
        organizationId: user?.organizationId || ''
      }),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
    retryDelay: 1000,
    enabled: !!authenticated && !!user?.organizationId
  })

  // Estado de carregamento
  if (isLoading) {
    return (
      <div style={{ padding: 24, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" tip="Carregando dashboard..." />
      </div>
    )
  }

  // Estado de erro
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

  // Renderizar dashboard (mesmo com dados vazios)
  return (
    <div style={{ padding: 24 }}>
      {/* Header com filtros */}
      <SalesDashboardHeader
        filters={filters}
        onFiltersChange={setFilters}
        onRefresh={() => refetch()}
        refreshing={isFetching}
        isFetching={isFetching}
      />

      {/* KPIs Grid */}
      {data && (
        <SalesDashboardKPIGrid
          kpis={data.kpis}
          loading={isFetching}
          description={data.chartDescriptions?.kpis}
        />
      )}

      {/* Progressão de vendas por período */}
      {data && (
        <SalesDashboardProgression
          data={data.progressionByPeriod}
          loading={isFetching}
          description={data.chartDescriptions?.progression}
        />
      )}

      {/* Agregações por status, construtora, empreendimento, estágio */}
      {data && <SalesDashboardAggregations data={data} loading={isFetching} />}

      {/* Distribuição de vendas por construtora */}
      {data && (
        <SalesDashboardDistribution
          data={data.companyAggregation}
          loading={isFetching}
          description={data.chartDescriptions?.distribution}
        />
      )}

      {/* Dados demográficos de leads */}
      {data && (
        <LeadsDemographicsSection
          data={demographicsData || null}
          loading={demographicsLoading || isFetching}
          description={demographicsData?.description}
        />
      )}
    </div>
  )
}

export default SalesDashboardPage
