export interface LeadRoulette {
  id: string
  name: string
  identifier: string
  isDefault: boolean
  acceptanceTimeoutMinutes: number
  requiresAcceptance: boolean
  dispatchWindowEnabled: boolean
  dispatchStartLocalTime: string
  dispatchEndLocalTime: string
  dispatchTimeZoneId: string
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
