import type { RequiredStageType } from './requiredStageType'
import type { LeadBusinessStatus } from './leadBusinessStatus'
import type { Tag } from './tag'
import { ProfileType, type User } from './auth'

export type LeadResponseStatus = 'NONE' | 'NO_RESPONSE' | 'STOPPED_RESPONDING'

export enum LeadSource {
  Unknown = 0,
  Facebook = 1,
  Instagram = 2,
  Website = 3,
  Referral = 4,
  WalkIn = 5,
  WhatsApp = 6,
  Other = 7,
  Manual = 8,
}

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

export interface Lead {
  id: string
  name: string
  phoneNumber?: string
  email?: string
  cpf?: string | null
  leadContactId?: string | null
  isLockedByOtherSale?: boolean
  lockedAt?: string | null
  autoMatchNote?: string | null
  source: LeadSource
  sourceRaw?: string
  intakeChannel?: string | null
  attributionSource?: string | null
  attributionMedium?: string | null
  attributionCampaign?: string | null
  attributionContent?: string | null
  attributionTerm?: string | null
  attributionSourcePlatform?: string | null
  attributionRawSource?: string | null
  initialDistributionMethod?: string | null
  currentDistributionMethod?: string | null
  initialLeadRouletteId?: string | null
  status: LeadStatus
  businessStatus?: LeadBusinessStatus | null
  pipelineStageId: string
  pipelineStageName?: string
  assignedBrokerId?: string
  assignedBrokerName?: string
  ownershipType?: 'Organization' | 'Broker' | number
  ownerBrokerId?: string
  ownerBrokerName?: string
  notes?: string
  active: boolean
  customerId?: string
  customerName?: string
  saleId?: string
  expiresAt?: string
  acceptanceTimerStartsAt?: string
  acceptanceAssignmentStatus?: 'Pending' | 'Accepted' | 'Expired' | 'Rejected' | number
  acceptedAt?: string
  // When the lead entered its current pipeline stage (kanban column ordering)
  stageEnteredAt?: string
  // Manual position within the kanban column. When null/undefined the card is
  // ordered automatically by stageEnteredAt (newest entry on top). Effective
  // rank: boardOrder ?? -stageEnteredAt ticks (ascending).
  boardOrder?: number | null
  createdAt: string
  receivedAt?: string
  updatedAt?: string
  organizationId?: string
  contactInfoRestricted?: boolean
  // Personal Information
  gender?: string
  birthDate?: string
  city?: string
  hasDependents?: boolean | null
  // Financial Information
  monthlyIncome?: number
  employmentType?: string
  // Origin and Analysis Information - stored as strings to preserve original values
  leadOrigin?: string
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
  visitDoneAt?: string
  // Closing Information
  closingScheduled: boolean
  closingDate?: string
  closingDoneAt?: string
  // Qualification Information
  isQualified?: boolean | null
  qualificationReason?: string | null
  // Contact attempt outcome captured when entering the no-response stage
  hasMadeFiveContactAttempts?: boolean | null
  hasRespondedToMessage?: boolean | null
  responseStatus?: LeadResponseStatus
  responseNotes?: string | null
  responseMarkedAt?: string | null
  responseMarkedById?: string | null

  // Administrative discard workflow
  discardReason?: string | null
  discardStatus?: string | null
  discardNotes?: string | null
  discardedAt?: string | null
  discardedById?: string | null
  inactivatedAt?: string | null
  inactivatedById?: string | null

  // Analysis Completion timestamp
  analysisCompletedAt?: string
  // Analysis markers: track when a lead enters/exits the analysis stage
  sentToAnalysisAt?: string
  analysisDoneAt?: string
  analysisReferenceDate?: string
  // Lost lead tracking
  isLost: boolean
  lostAt?: string
  // Pipeline stage information
  pipelineStage?: {
    id: string
    name: string
    order: number
    isMandatory: boolean
    requiredStageType?: RequiredStageType | null
  }
  // Campaign/origin information (Meta ads etc.)
  campaignName?: string
  adSetName?: string
  adName?: string
  externalLeadId?: string
  // Lead roulette information
  leadRouletteId?: string
  leadRouletteName?: string
  // Tags/flags assigned to this lead (e.g. "Condicionado", "Pendência Doc")
  tags?: Tag[]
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
  [LeadSource.Manual]: 'Desconhecido',
}

export const LEAD_SOURCE_OPTIONS = Object.entries(LEAD_SOURCE_LABELS)
  .filter(([value]) => Number(value) !== LeadSource.Manual)
  .map(([value, label]) => ({ value: Number(value) as LeadSource, label }))

// When the source couldn't be mapped to a known LeadSource (Other/Unknown),
// show the raw string received from the integration (e.g. "fb_ads") instead
// of the generic label, so unmapped aliases are visible in the UI.
export function getLeadSourceLabel(lead: Pick<Lead, 'source' | 'sourceRaw'>): string {
  const isUnmapped = lead.source === LeadSource.Other || lead.source === LeadSource.Unknown
  if (isUnmapped && lead.sourceRaw) {
    return lead.sourceRaw.trim().toLowerCase() === 'manual'
      ? LEAD_SOURCE_LABELS[LeadSource.Unknown]
      : lead.sourceRaw
  }
  return LEAD_SOURCE_LABELS[lead.source]
}

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  [LeadStatus.New]: 'Novo',
  [LeadStatus.AwaitingAcceptance]: 'Aguardando Aceite',
  [LeadStatus.Accepted]: 'Aceito',
  [LeadStatus.Contacted]: 'Contatado',
  [LeadStatus.VisitScheduled]: 'Visita Agendada',
  [LeadStatus.ProposalSent]: 'Proposta Enviada',
  [LeadStatus.UnderAnalysis]: 'Em Análise',
  [LeadStatus.FinancingApproved]: 'Financiamento Aprovado',
  [LeadStatus.InSalesProcess]: 'Em Processo de Venda',
  [LeadStatus.Lost]: 'Perdido',
  [LeadStatus.AwaitingManagerReview]: 'Aguardando Revisão do Gerente',
  [LeadStatus.Converted]: 'Convertido',
}

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  [LeadStatus.New]: '#8c8c8c',
  [LeadStatus.AwaitingAcceptance]: '#faad14',
  [LeadStatus.Accepted]: '#52c41a',
  [LeadStatus.Contacted]: '#1890ff',
  [LeadStatus.VisitScheduled]: '#722ed1',
  [LeadStatus.ProposalSent]: '#eb2f96',
  [LeadStatus.UnderAnalysis]: '#fa8c16',
  [LeadStatus.FinancingApproved]: '#13c2c2',
  [LeadStatus.InSalesProcess]: '#2f54eb',
  [LeadStatus.Lost]: '#ff4d4f',
  [LeadStatus.AwaitingManagerReview]: '#fadb14',
  [LeadStatus.Converted]: '#52c41a',
}

/** Distribution method of a lead delivered by the broker's own integration token (no roulette). */
export const DIRECT_BROKER_DISTRIBUTION = 'DIRECT_BROKER'

/**
 * True for a lead received through the broker's own integration token (no
 * roulette). It must be accepted like a roulette lead, but never expires and
 * cannot be rejected.
 */
export function isDirectBrokerLead(lead: Pick<Lead, 'currentDistributionMethod'>): boolean {
  return lead.currentDistributionMethod === DIRECT_BROKER_DISTRIBUTION
}

/**
 * Returns true when the given user is allowed to see the lead's contact data
 * (phone, email, notes and personal info). Mirrors the API masking rule:
 * ADMIN always sees; a BROKER sees after the lead is accepted and assigned to
 * them, or at any time when they are the lead's owner (e.g. it came through
 * their own integration) while a roulette has it with a teammate. A lead from
 * the broker's own integration (no roulette) stays hidden until they accept it.
 * When in doubt, prefer `lead.contactInfoRestricted` returned by the API — this
 * helper is a client-side convenience for enabling/disabling UI actions.
 */
export function canViewLeadContact(lead: Pick<Lead, 'acceptedAt' | 'assignedBrokerId' | 'ownerBrokerId' | 'contactInfoRestricted' | 'currentDistributionMethod'>, user?: User | null): boolean {
  if (lead.contactInfoRestricted) return false
  if (!user) return false
  if ((user?.profileType === ProfileType.ADMIN || user?.profileType === ProfileType.REGIONAL_MASTER)) return true
  const isAccepted = !!lead.acceptedAt && !!lead.assignedBrokerId && lead.assignedBrokerId === user.id
  const isPendingOwnDirectLead = isDirectBrokerLead(lead) && lead.assignedBrokerId === user.id && !lead.acceptedAt
  if (lead.ownerBrokerId === user.id && !isPendingOwnDirectLead) return true
  return isAccepted
}
