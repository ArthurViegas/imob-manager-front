import api from './api'

export interface DashboardSummary {
  totalSaleCommissions: number
  totalVgv: number
  totalBrokerCommissions: number
  totalCompanyCommissions: number
  totalCustomers: number
  commissionsByMonth: { month: string; value: number }[]
  totalBrokerPayments?: number
  totalBrokerOutstanding?: number
  salesCount?: number
  ticketAverage?: number
  paymentsByMonth?: { month: string; value: number }[]
}

export const getDashboardSummary = async (
  params: { startDate?: string | null; endDate?: string | null; companyId?: string; brokerId?: string; status?: boolean }
): Promise<DashboardSummary> => {
  const query = new URLSearchParams()
  if (params.startDate) query.append('startDate', params.startDate)
  if (params.endDate) query.append('endDate', params.endDate)
  if (params.companyId) query.append('companyId', params.companyId)
  if (params.brokerId) query.append('brokerId', params.brokerId)
  if (params.status !== undefined) query.append('status', params.status ? 'true' : 'false')
  const { data } = await api.get<DashboardSummary>(`/dashboard/summary?${query.toString()}`)
  return data
}