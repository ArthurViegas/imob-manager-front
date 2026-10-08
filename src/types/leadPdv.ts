import type { LeadBusinessStatus } from './leadBusinessStatus'

export interface LeadPdvTag {
  id: string
  name: string
  color: string
}

export interface LeadPdvItem {
  id: string
  assignedBrokerId?: string
  assignedBrokerName?: string
  ownershipType?: 'Organization' | 'Broker' | number
  ownerBrokerId?: string
  sentToAnalysisAt?: string
  name: string
  tags?: LeadPdvTag[]
  businessStatus?: LeadBusinessStatus | null
  analysisNotes?: string
}
