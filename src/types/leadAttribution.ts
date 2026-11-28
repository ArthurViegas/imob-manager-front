export interface LeadDistributionHistoryEntry {
  id: string
  fromMethod?: string | null
  toMethod?: string | null
  fromRouletteId?: string | null
  fromRouletteName?: string | null
  toRouletteId?: string | null
  toRouletteName?: string | null
  fromAssignedBrokerId?: string | null
  fromAssignedBrokerName?: string | null
  toAssignedBrokerId?: string | null
  toAssignedBrokerName?: string | null
  changedById?: string | null
  changedByName?: string | null
  reason?: string | null
  changeSource?: string | null
  changedAt: string
}

export const INTAKE_CHANNEL_LABELS: Record<string, string> = {
  UNKNOWN: 'Não identificado',
  MANUAL: 'Manual',
  INTEGRATION: 'Integração',
  CHATBOT: 'Chatbot',
  WEBSITE: 'Site',
  IMPORT: 'Importação',
  API: 'API',
}

export const DISTRIBUTION_METHOD_LABELS: Record<string, string> = {
  NONE: 'Sem distribuição',
  MANUAL: 'Manual',
  ROULETTE: 'Roleta',
  DIRECT_BROKER: 'Corretor direto',
  INTEGRATION_OWNER: 'Proprietário da integração',
}
