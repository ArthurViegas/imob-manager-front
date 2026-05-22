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