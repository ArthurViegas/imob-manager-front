export interface LeadDistributionSettings {
  id?: string
  acceptTimeoutMinutes: number
  createdAt: string
  updatedAt?: string
}

export interface LeadRoulette {
  id: string
  name: string
  isDefault: boolean
  acceptanceTimeoutMinutes: number
  activeParticipantCount: number
  totalParticipantCount: number
  createdAt: string
  updatedAt?: string
}

export interface LeadRouletteParticipantRow {
  brokerId: string
  participantId?: string
  brokerName: string
  brokerEmail: string
  isActive: boolean
  profileType: number
  leadRouletteId: string
}
