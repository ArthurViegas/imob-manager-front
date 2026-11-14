import api from './api'
import type { LeadRoulette, LeadRouletteParticipantRow } from '../types/leadDistribution'

const normalizeLeadRoulette = (roulette: LeadRoulette): LeadRoulette => ({
  ...roulette,
  requiresAcceptance: roulette.requiresAcceptance ?? true,
  dispatchWindowEnabled: roulette.dispatchWindowEnabled ?? true,
  dispatchStartLocalTime: roulette.dispatchStartLocalTime ?? '07:55',
  dispatchEndLocalTime: roulette.dispatchEndLocalTime ?? '20:45',
  dispatchTimeZoneId: roulette.dispatchTimeZoneId ?? 'America/Sao_Paulo',
})

export const listLeadRoulettes = async (): Promise<LeadRoulette[]> => {
  const { data } = await api.get<LeadRoulette[]>('/lead-roulettes')
  return data.map(normalizeLeadRoulette)
}

export const createLeadRoulette = async (name: string): Promise<LeadRoulette> => {
  const { data } = await api.post<LeadRoulette>('/lead-roulettes', { name })
  return normalizeLeadRoulette(data)
}

export const renameLeadRoulette = async (id: string, name: string): Promise<LeadRoulette> => {
  const { data } = await api.patch<LeadRoulette>(`/lead-roulettes/${id}`, { name })
  return normalizeLeadRoulette(data)
}

export const deleteLeadRoulette = async (id: string): Promise<void> => {
  await api.delete(`/lead-roulettes/${id}`)
}

export interface LeadRouletteConfigurationRequest {
  acceptanceTimeoutMinutes: number
  requiresAcceptance: boolean
  participantIds: string[]
  dispatchWindowEnabled: boolean
  dispatchStartLocalTime: string
  dispatchEndLocalTime: string
  dispatchTimeZoneId: string
}

export interface LeadRouletteConfigurationResponse {
  roulette: LeadRoulette
  participants: LeadRouletteParticipantRow[]
}

export const updateLeadRouletteConfiguration = async (
  rouletteId: string,
  config: LeadRouletteConfigurationRequest
): Promise<LeadRouletteConfigurationResponse> => {
  const { data } = await api.put<LeadRouletteConfigurationResponse>(
    `/lead-roulettes/${rouletteId}/configuration`,
    config
  )
  return {
    ...data,
    roulette: normalizeLeadRoulette(data.roulette),
  }
}
