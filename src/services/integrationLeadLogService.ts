import api from './api'
import type { IntegrationLeadLogPage, IntegrationLeadLogStatus } from '../types/integrationLeadLog'

export const getIntegrationLeadLogs = async (params: {
  status?: IntegrationLeadLogStatus
  page?: number
  pageSize?: number
}): Promise<IntegrationLeadLogPage> => {
  const { data } = await api.get<IntegrationLeadLogPage>('/integration-lead-logs', { params })
  return data
}
