export enum LeadStatus {
  New = 0,
  Contacted = 1,
  VisitScheduled = 2,
  ProposalSent = 3,
  DocumentsRequested = 4,
  Converted = 5,
  Lost = 6,
}

export enum LeadSource {
  Unknown = 0,
  Facebook = 1,
  Instagram = 2,
  Website = 3,
  Referral = 4,
  WalkIn = 5,
  WhatsApp = 6,
  Other = 7,
}

export interface Lead {
  id: string
  name: string
  phoneNumber?: string
  email?: string
  source: LeadSource
  status: LeadStatus
  assignedBrokerId?: string
  notes?: string
  active: boolean
  convertedCustomerId?: string
  createdAt: string
  updatedAt?: string
}

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  [LeadStatus.New]: 'NOVO LEAD',
  [LeadStatus.Contacted]: 'CONTATADO',
  [LeadStatus.VisitScheduled]: 'VISITA AGENDADA',
  [LeadStatus.ProposalSent]: 'PROPOSTA ENVIADA',
  [LeadStatus.DocumentsRequested]: 'DOCUMENTOS SOLICITADOS',
  [LeadStatus.Converted]: 'CONVERTIDO',
  [LeadStatus.Lost]: 'PERDIDO',
}

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  [LeadStatus.New]: '#1890ff',
  [LeadStatus.Contacted]: '#13c2c2',
  [LeadStatus.VisitScheduled]: '#722ed1',
  [LeadStatus.ProposalSent]: '#fa8c16',
  [LeadStatus.DocumentsRequested]: '#fadb14',
  [LeadStatus.Converted]: '#52c41a',
  [LeadStatus.Lost]: '#f5222d',
}

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  [LeadSource.Unknown]: 'Desconhecido',
  [LeadSource.Facebook]: 'Facebook',
  [LeadSource.Instagram]: 'Instagram',
  [LeadSource.Website]: 'Website',
  [LeadSource.Referral]: 'Indicação',
  [LeadSource.WalkIn]: 'Visita ao escritório',
  [LeadSource.WhatsApp]: 'WhatsApp',
  [LeadSource.Other]: 'Outro',
}
