import api from './api'
import type { ActivityLogPage } from '../types/activityLog'

const getActivityLog = async (path: string): Promise<ActivityLogPage> => {
  const { data } = await api.get<ActivityLogPage>(path, {
    params: { page: 1, pageSize: 100 },
    headers: { 'Cache-Control': 'no-cache' },
  })
  return data
}

export const getLeadActivityLog = (leadId: string) =>
  getActivityLog(`/leads/${leadId}/activity-log`)

export const getSaleActivityLog = (saleId: string) =>
  getActivityLog(`/sales/${saleId}/activity-log`)
