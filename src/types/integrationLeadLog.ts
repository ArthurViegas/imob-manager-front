export type IntegrationLeadLogStatus = 'Processed' | 'Failed' | 'ProcessedWithWarning'

export interface IntegrationLeadLog {
  id: string
  rawPayload: string
  source?: string
  status: IntegrationLeadLogStatus
  errorReason?: string
  leadId?: string
  createdAt: string
  processedAt?: string
}

export interface IntegrationLeadLogPage {
  items: IntegrationLeadLog[]
  total: number
  page: number
  pageSize: number
}
