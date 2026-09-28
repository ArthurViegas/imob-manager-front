import api from './api'
import type { LeadBusinessStatus } from '../types/leadBusinessStatus'

export const getLeadBusinessStatuses = async (): Promise<LeadBusinessStatus[]> => {
  const { data } = await api.get<LeadBusinessStatus[]>('/lead-business-statuses')
  return data
}
