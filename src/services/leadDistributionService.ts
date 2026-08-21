import api from './api'
import type { LeadDistributionSettings, LeadRouletteParticipantRow } from '../types/leadDistribution'

export const getLeadDistributionSettings = async (): Promise<LeadDistributionSettings> => {
  const { data } = await api.get<LeadDistributionSettings>('/lead-distribution/settings')
  return data
}

export const updateLeadDistributionSettings = async (payload: { acceptTimeoutMinutes: number }): Promise<LeadDistributionSettings> => {
  const { data } = await api.put<LeadDistributionSettings>('/lead-distribution/settings', payload)
  return data
}

export const listLeadRouletteParticipants = async (leadRouletteId: string, search?: string): Promise<LeadRouletteParticipantRow[]> => {
  const { data } = await api.get<LeadRouletteParticipantRow[]>('/lead-distribution/participants', {
    params: {
      leadRouletteId,
      ...(search ? { search } : {}),
    },
  })
  return data
}

export const addLeadRouletteParticipant = async (brokerId: string, leadRouletteId: string): Promise<LeadRouletteParticipantRow> => {
  const { data } = await api.post<LeadRouletteParticipantRow>('/lead-distribution/participants', { brokerId, leadRouletteId })
  return data
}

export const updateLeadRouletteParticipant = async (participantId: string, isActive: boolean): Promise<LeadRouletteParticipantRow> => {
  const { data } = await api.patch<LeadRouletteParticipantRow>(`/lead-distribution/participants/${participantId}`, { isActive })
  return data
}

export const deleteLeadRouletteParticipant = async (participantId: string): Promise<void> => {
  await api.delete(`/lead-distribution/participants/${participantId}`)
}
