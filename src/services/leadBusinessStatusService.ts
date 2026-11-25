import api from './api'
import type {
  LeadBusinessStatus,
  LeadBusinessStatusHistoryEntry,
} from '../types/leadBusinessStatus'

export const getLeadBusinessStatuses = async (): Promise<LeadBusinessStatus[]> => {
  const { data } = await api.get<LeadBusinessStatus[]>('/lead-business-statuses')
  return data
}

export const getLeadBusinessStatusHistory = async (
  leadId: string,
): Promise<LeadBusinessStatusHistoryEntry[]> => {
  const { data } = await api.get<LeadBusinessStatusHistoryEntry[]>(
    `/leads/${leadId}/business-status-history`,
    {
      headers: {
        'Cache-Control': 'no-cache',
      },
    },
  )
  return data
}
