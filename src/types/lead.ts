export enum LeadStatus {
  New = 0,
  AwaitingAcceptance = 1,
  Accepted = 2,
  Contacted = 3,
  VisitScheduled = 4,
  ProposalSent = 5,
  UnderAnalysis = 6,
  FinancingApproved = 7,
  InSalesProcess = 8,
  Lost = 9,
  AwaitingManagerReview = 10,
  Converted = 11,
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
  assignedBrokerName?: string
  notes?: string
  active: boolean
  customerId?: string
  customerName?: string
  saleId?: string
  expiresAt?: string
  acceptedAt?: string
  createdAt: string
  updatedAt?: string
  // Personal Information - stored as strings to preserve original values
  gender?: string
  ageRange?: string
  city?: string
  // Financial Information - stored as strings to preserve original values
  incomeRange?: string
  employmentType?: string
  // Origin and Analysis Information - stored as strings to preserve original values
  leadOrigin?: string
  priority?: string
  analysisStatus?: string
  vgv?: string
  analysisNotes?: string
  // Property Information - stored as strings to preserve original values
  builderName?: string
  projectName?: string
  brokerName?: string
  cca?: string
  // Visit Information
  visitScheduled: boolean
  visitDate?: string
  leadReceivedDate?: string
  // Analysis Completion timestamp
  analysisCompletedAt?: string
}

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  [LeadStatus.New]: 'NOVO LEAD',
  [LeadStatus.AwaitingAcceptance]: 'AGUARDANDO ACEITE',
  [LeadStatus.Accepted]: 'LEAD ACEITO',
  [LeadStatus.Contacted]: 'CONTATADO',
  [LeadStatus.VisitScheduled]: 'VISITA AGENDADA',
  [LeadStatus.ProposalSent]: 'PROPOSTA ENVIADA',
  [LeadStatus.UnderAnalysis]: 'EM ANÁLISE',
  [LeadStatus.FinancingApproved]: 'FINANCIAMENTO APROVADO',
  [LeadStatus.InSalesProcess]: 'EM PROCESSO DE VENDA',
  [LeadStatus.Lost]: 'PERDIDO',
  [LeadStatus.AwaitingManagerReview]: 'AGUARDANDO REVISÃO DO GERENTE',
  [LeadStatus.Converted]: 'CONVERTIDO',
}

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  [LeadStatus.New]: '#1890ff',
  [LeadStatus.AwaitingAcceptance]: '#faad14',
  [LeadStatus.Accepted]: '#52c41a',
  [LeadStatus.Contacted]: '#13c2c2',
  [LeadStatus.VisitScheduled]: '#722ed1',
  [LeadStatus.ProposalSent]: '#fa8c16',
  [LeadStatus.UnderAnalysis]: '#fadb14',
  [LeadStatus.FinancingApproved]: '#52c41a',
  [LeadStatus.InSalesProcess]: '#096dd9',
  [LeadStatus.Lost]: '#f5222d',
  [LeadStatus.AwaitingManagerReview]: '#722ed1',
  [LeadStatus.Converted]: '#52c41a',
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
