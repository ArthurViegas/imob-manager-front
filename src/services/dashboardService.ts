import api from './api'

export interface SeriesPoint {
  month: string
  value: number
}

export interface DashboardSummary {
  totalSaleCommissions: number
  totalVgv: number
  totalBrokerCommissions: number
  totalCompanyCommissions: number
  totalCustomers: number
  commissionsByMonth: SeriesPoint[]
  totalBrokerPayments?: number
  totalBrokerOutstanding?: number
  salesCount?: number
  ticketAverage?: number
  paymentsByMonth?: SeriesPoint[]
}

export interface InventorySnapshot {
  absorptionRate: number
  lowInventoryProperties: Array<{
    propertyId: string
    name: string
    totalUnits: number
    availableUnits: number
  }>
}

export interface AdminDashboardOverview {
  summary: DashboardSummary
  inventory: InventorySnapshot
}

export interface BrokerDashboardOverview {
  summary: DashboardSummary
}

export interface DashboardFilters {
  startDate?: string | null
  endDate?: string | null
  companyId?: string
  brokerId?: string
  status?: boolean
}

const buildQueryString = (params: DashboardFilters = {}) => {
  const query = new URLSearchParams()
  if (params.startDate) query.append('startDate', params.startDate)
  if (params.endDate) query.append('endDate', params.endDate)
  if (params.companyId) query.append('companyId', params.companyId)
  if (params.brokerId) query.append('brokerId', params.brokerId)
  if (params.status !== undefined) query.append('status', params.status ? 'true' : 'false')
  return query.toString()
}

export const getDashboardSummary = async (params: DashboardFilters = {}): Promise<DashboardSummary> => {
  const qs = buildQueryString(params)
  const { data } = await api.get<DashboardSummary>(`/dashboard/summary?${qs}`)
  return data
}

export const getAdminOverview = async (params: DashboardFilters = {}): Promise<AdminDashboardOverview> => {
  const qs = buildQueryString(params)
  const { data } = await api.get<AdminDashboardOverview>(`/dashboard/admin/overview?${qs}`)
  return data
}

export const getBrokerOverview = async (params: DashboardFilters = {}): Promise<BrokerDashboardOverview> => {
  const qs = buildQueryString(params)
  const { data } = await api.get<BrokerDashboardOverview>(`/dashboard/broker/overview?${qs}`)
  return data
}

// ─── Management Dashboard (generic, reusable across roles) ─────────────────

export interface DashboardKPI {
  leadsToday: number
  leadsThisMonth: number
  leadsReceivedToday: number
  leadsReceivedThisMonth: number
  leadsAccepted: number
  leadsExpired: number
  leadsPending: number
  visitsThisMonth: number
  documentsThisMonth: number
  approvedThisMonth: number
  closingsThisMonth: number
  salesThisMonth: number
  vgvThisMonth: number
  commissionGenerated: number
  commissionPaid: number
  pendingCommissions: number
  conversionRate: number
}

export interface StatusGroup {
  status: string
  count: number
  percentage: number
}

export interface DashboardPipeline {
  leadPipeline: StatusGroup[]
  salesPipeline: StatusGroup[]
}

export interface RankingItem {
  id: string
  name: string
  rank: number
}

export interface BrokerRanking extends RankingItem {
  leadCount: number
  saleCount: number
  conversionRate: number
  vgv: number
  generatedCommission: number
  paidCommission: number
}

export interface DashboardAlerts {
  awaitingAcceptance: number
  expiredLeads: number
  awaitingCommission: number
  pendingCommissionPayments: number
}

export interface TrendData {
  period: string
  label: string
  value: number
}

export interface FunnelStage {
  stage: string
  order: number
  count: number
  noResponseCount: number
  stoppedRespondingCount: number
  percentage: number
  requiredStageTypeCode?: string
}

export interface FunnelSummary {
  overallConversionRate: number
  averageSalesCycleDays: number
  completedSalesCount: number
}

export interface FunnelCacheMetadata {
  updatedAt: string
  incremental: boolean
}

export interface CategoryDistribution {
  category: string
  count: number
  percentage: number
}

export interface DashboardTrends {
  salesByMonth: TrendData[]
  commissionByMonth: TrendData[]
  vgvByMonth: TrendData[]
}

export interface ManagementDashboard {
  kpIs: DashboardKPI
  pipeline: DashboardPipeline
  corporateFunnel: FunnelStage[]
  corporateFunnelCache?: FunnelCacheMetadata
  funnelSummary: FunnelSummary
  leadSourceDistribution: CategoryDistribution[]
  brokerRanking: BrokerRanking[]
  alerts: DashboardAlerts
  trends: DashboardTrends
}

export interface ManagementDashboardFilters {
  startDate?: string | null
  endDate?: string | null
  companyId?: string
  brokerId?: string
}

const buildManagementQueryString = (params: ManagementDashboardFilters = {}) => {
  const query = new URLSearchParams()
  if (params.startDate) query.append('startDate', params.startDate)
  if (params.endDate) query.append('endDate', params.endDate)
  if (params.companyId) query.append('companyId', params.companyId)
  if (params.brokerId) query.append('brokerId', params.brokerId)
  return query.toString()
}

export const getManagementDashboard = async (
  params: ManagementDashboardFilters = {},
  forceRefresh = false,
): Promise<ManagementDashboard> => {
  const qs = buildManagementQueryString(params)
  const suffix = forceRefresh ? `${qs ? '&' : ''}forceRefresh=true` : ''
  const { data } = await api.get<ManagementDashboard>(`/dashboard/management?${qs}${suffix}`)
  return data
}

// ─── Broker Dashboard V1 ─────────────────────────────────────────────────────

export interface BrokerKPI {
  leadsReceivedThisMonth: number
  leadsReceivedToday: number
  leadsAccepted: number
  leadsExpired: number
  leadsPending: number
  acceptanceRate: number
  salesThisMonth: number
  monthlyGoalPercentage: number
  expectedCommission: number
  conversionRate: number
  conversionRateVariation: number
}

export interface BrokerPerformance {
  averageTicket: number
  approvalRate: number
  averageConversionTimeDays: number
  monthlyGoalProgress: number
  monthlySalesCount: number
}

export interface BrokerPriority {
  type: string
  count: number
  label: string
  icon: string
  navigationPath: string
}

export interface RecentSale {
  saleId: string
  customerName: string
  propertyName: string
  saleValue: number
  commission: number
  status: string
  saleDate: string
}

export interface BrokerDashboard {
  kpIs: BrokerKPI
  leadFunnel: FunnelStage[]
  leadFunnelCache?: FunnelCacheMetadata
  funnelSummary: FunnelSummary
  performance: BrokerPerformance
  leadSourceDistribution: CategoryDistribution[]
  monthlySalesTrend: TrendData[]
  priorities: BrokerPriority[]
  recentSales: RecentSale[]
}

export const getBrokerDashboard = async (
  params: ManagementDashboardFilters = {},
  forceRefresh = false,
): Promise<BrokerDashboard> => {
  const qs = buildManagementQueryString(params)
  const suffix = forceRefresh ? `${qs ? '&' : ''}forceRefresh=true` : ''
  const { data } = await api.get<BrokerDashboard>(`/dashboard/broker?${qs}${suffix}`)
  return data
}

// ─── Analítico: Funnel Relationship KPIs ─────────────────────────────────────

export interface FunnelRelationshipKPI {
  fromStageCode: string
  fromStageLabel: string
  toStageCode: string
  toStageLabel: string
  sourceCount: number
  destinationCount: number
  inputPerOutput: number | null
  hasOutput: boolean
}

export interface FunnelRelationshipAnalytics {
  startDate?: string | null
  endDate?: string | null
  cohortDefinition: string
  kpis: FunnelRelationshipKPI[]
}

export const getFunnelRelationshipAnalytics = async (
  params: ManagementDashboardFilters = {}
): Promise<FunnelRelationshipAnalytics> => {
  const qs = buildManagementQueryString(params)
  const { data } = await api.get<FunnelRelationshipAnalytics>(`/dashboard/analytics/funnel-relationships?${qs}`)
  return data
}