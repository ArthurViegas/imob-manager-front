/**
 * Tipos para o Dashboard de Vendas/Leads
 * 
 * Estrutura consolidada com:
 * - KPIs principais
 * - Progressão de vendas
 * - Agregações (status, construtora, empreendimento, estágio)
 * - Dados demográficos de leads
 */

export interface SalesDashboardFilters {
  startDate: Date | null
  endDate: Date | null
  brokerId?: string
  organizationId?: string
}

export interface SalesDashboardKPI {
  vgvTotal: number
  ticketAverage: number
  leadsCount: number
  customersCount: number
  salesCount: number
  commissionsGenerated: number
  commissionsPaid: number
  pendingCommissions: number
}

export interface SalesProgression {
  period: string
  label: string
  salesCount: number
  vgvTotal: number
  commissionsGenerated: number
}

export interface AggregationItem {
  id?: string
  name: string
  count: number
  vgvTotal: number
  percentage: number
}

export interface LeadsDemographics {
  originAggregation: AggregationItem[]
  cityAggregation: AggregationItem[]
  genderAggregation: AggregationItem[]
  incomeRangeAggregation: AggregationItem[]
  employmentTypeAggregation: AggregationItem[]
  ageRangeAggregation: AggregationItem[]
  description?: string
}

export interface SalesDashboardOverview {
  kpis: SalesDashboardKPI
  progressionByPeriod: SalesProgression[]
  statusAggregation: AggregationItem[]
  companyAggregation: AggregationItem[]
  propertyAggregation: AggregationItem[]
  pipelineStageAggregation: AggregationItem[]
  chartDescriptions?: Record<string, string>
}
