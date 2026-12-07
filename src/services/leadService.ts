import api from './api'
import { Lead, LeadSource, LeadStatus, type LeadResponseStatus } from '../types/lead'
import type { LeadPdvItem } from '../types/leadPdv'
import type { LeadDateFilter } from '../types/dateFilter'

export const getLeads = async (period?: LeadDateFilter): Promise<Lead[]> => {
  const hasPeriod = period?.startDate || period?.endDate || period?.analysisStartDate || period?.analysisEndDate
  // dateType only matters alongside startDate/endDate; omit it otherwise.
  const { dateType, ...dates } = period ?? {}
  const { data } = await api.get<Lead[]>('/leads', {
    params: hasPeriod
      ? { ...dates, ...(dateType && (dates.startDate || dates.endDate) ? { dateType } : {}) }
      : undefined,
  })
  return data
}

export interface ExpiredLeadCard {
  leadId: string
  name: string
  assignedBrokerName?: string
  currentBrokerName?: string
  currentBrokerId?: string
  pipelineStageName?: string
  assignedAt: string
  expiredAt: string
}

export interface PagedExpiredLeads {
  items: ExpiredLeadCard[]
  page: number
  pageSize: number
  totalItems: number
  hasNextPage: boolean
}

export interface LockedLeadCard {
  leadId: string
  name: string
  brokerName?: string
  pipelineStageName?: string
  lockedAt: string
  lockedBySaleId?: string
}

export interface PagedLockedLeads {
  items: LockedLeadCard[]
  page: number
  pageSize: number
  totalItems: number
  hasNextPage: boolean
}

export const getExpiredLeads = async (
  page = 1,
  pageSize = 20,
  period?: LeadDateFilter,
  brokerId?: string,
): Promise<PagedExpiredLeads> => {
  const { data } = await api.get<PagedExpiredLeads>('/leads/expired', {
    params: { page, pageSize, ...(period ?? {}), ...(brokerId ? { brokerId } : {}) },
  })
  return data
}

export const getLockedLeads = async (
  page = 1,
  pageSize = 20,
  period?: LeadDateFilter,
  brokerId?: string,
): Promise<PagedLockedLeads> => {
  const { data } = await api.get<PagedLockedLeads>('/leads/locked-by-sale', {
    params: { page, pageSize, ...(period ?? {}), ...(brokerId ? { brokerId } : {}) },
  })
  return data
}

export const getAnalysisLeads = async (assignedBrokerId?: string, period?: LeadDateFilter): Promise<LeadPdvItem[]> => {
  const params = {
    ...(assignedBrokerId ? { assignedBrokerId } : {}),
    ...(period || {}),
  }
  const { data } = await api.get<LeadPdvItem[]>('/leads/analysis', {
    params: Object.keys(params).length > 0 ? params : undefined,
  })
  return data
}

export interface UpdateLeadPdvPayload {
  businessStatusId?: string | null
  tagIds: string[]
  analysisNotes?: string
}

export const updateLeadPdv = async (id: string, body: UpdateLeadPdvPayload): Promise<LeadPdvItem> => {
  const { data } = await api.put<LeadPdvItem>(`/leads/${id}/analysis-workspace`, body)
  return data
}

export const updateLeadBusinessStatus = async (id: string, businessStatusId: string): Promise<Lead> => {
  const { data } = await api.patch<Lead>(`/leads/${id}/business-status`, { businessStatusId })
  return data
}

export const getLeadById = async (id: string, assignmentId?: string): Promise<Lead> => {
  const { data } = await api.get<Lead>(`/leads/${id}`, {
    params: assignmentId ? { assignmentId } : undefined,
  })
  return data
}

export interface LeadDuplicateCard {
  leadId: string
  brokerName?: string | null
  stageName?: string | null
  status: string
  isLockedByOtherSale: boolean
  createdAt: string
}

export interface LeadDuplicateMatch {
  hasMatch: boolean
  matchedBy?: 'PhoneNumber' | 'Email' | 'CPF'
  leadContactId?: string
  existingCards: LeadDuplicateCard[]
}

export const checkLeadDuplicate = async (params: {
  phoneNumber?: string
  email?: string
  cpf?: string
}): Promise<LeadDuplicateMatch> => {
  const { data } = await api.post<LeadDuplicateMatch>('/leads/check-duplicate', params)
  return data
}

// Manual lead creation payload: server-managed fields (id, organizationId,
// status, sale/customer links, external/dedup fields) are never sent. The
// selected initial pipeline stage and acquisition source are provided by the form;
// `assignedBrokerId` is only honored for ADMIN users.
export interface CreateLeadPayload {
  name: string
  phoneNumber?: string
  email?: string
  cpf?: string
  forceNewContact?: boolean
  source?: LeadSource
  leadOrigin?: string
  pipelineStageId: string
  notes?: string
  receivedAt?: string
  commissionDate?: string
  saleDate?: string
  assignedBrokerId?: string
  gender?: string
  birthDate?: string | null
  city?: string
  hasDependents?: boolean | null
  monthlyIncome?: number | null
  employmentType?: string
  analysisStatus?: string
  vgv?: string
  analysisNotes?: string
  analysisReferenceDate?: string
  builderName?: string
  projectName?: string
  brokerName?: string
  cca?: string
  visitScheduled?: boolean
  visitDate?: string
  visitDoneAt?: string
  closingScheduled?: boolean
  closingDate?: string
  closingDoneAt?: string
  isQualified?: boolean
  qualificationReason?: string
  sale?: {
    saleValue: number
    propertyId?: string
    notes?: string
    propertyCommissionPercent?: number
    brokerCommissionPercent?: number
    vgv?: number
    saleDate?: string
    commissionDate?: string
  }
}

export const createLead = async (lead: CreateLeadPayload): Promise<Lead> => {
  const { data } = await api.post<Lead>('/leads', lead)
  return data
}

export const updateLead = async (id: string, lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead> => {
  const { data } = await api.put<Lead>(`/leads/${id}`, lead)
  return data
}

export const deleteLead = async (id: string): Promise<void> => {
  await api.delete(`/leads/${id}`)
}

export const permanentlyDeleteLead = async (id: string): Promise<void> => {
  await api.delete(`/leads/${id}/permanent`)
}

export const updateLeadStatus = async (id: string, status: LeadStatus): Promise<Lead> => {
  const { data } = await api.patch<Lead>(`/leads/${id}/status`, { status })
  return data
}

export interface UpdateLeadResponseStatusPayload {
  status: LeadResponseStatus
  hasMadeFiveContactAttempts?: boolean
  hasRespondedToMessage?: boolean
  notes?: string
}

export interface MoveLeadToStageVisitPayload {
  // Scheduled appointment date/time when entering a LEAD_VISIT stage (Case 1)
  visitScheduledFor?: string
  // Performed date/time when entering with an already-done visit (Case 2)
  // or when exiting a visit stage confirming the visit happened
  visitDoneAt?: string
  // Exit confirmation that the scheduled visit did not happen
  visitNotPerformed?: boolean
}

export interface MoveLeadToStageClosingPayload {
  closingScheduledFor?: string
  closingDoneAt?: string
  closingNotPerformed?: boolean
  // Closing-entry only: business status the analysis ended with. Persisted via
  // the business-status endpoint before the stage move; not sent to move-stage.
  businessStatusId?: string
}

export interface MoveLeadToStageQualificationPayload {
  isQualified: boolean
  qualificationReason?: string
}

// Drop position inside the target column: the ids of the cards directly above
// (beforeLeadId) and below (afterLeadId) the insertion point. Omitted positions
// keep the automatic ordering (top of the column on stage change).
export interface MoveLeadToStagePositionPayload {
  beforeLeadId?: string
  afterLeadId?: string
}

type MoveLeadToStagePayload =
  | MoveLeadToStageVisitPayload
  | MoveLeadToStageClosingPayload
  | MoveLeadToStageQualificationPayload
  | UpdateLeadResponseStatusPayload

export const moveLeadToStage = async (
  id: string,
  pipelineStageId: string,
  payload?: MoveLeadToStagePayload & MoveLeadToStagePositionPayload,
): Promise<Lead> => {
  const { data } = await api.patch<Lead>(`/leads/${id}/stage`, { pipelineStageId, ...payload })
  return data
}

export const updateLeadResponseStatus = async (
  id: string,
  payload: UpdateLeadResponseStatusPayload,
): Promise<Lead> => {
  const { data } = await api.patch<Lead>(`/leads/${id}/response-status`, payload)
  return data
}

export const assignBroker = async (id: string, brokerId: string): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/assign`, { brokerId })
  return data
}

export const acceptLead = async (id: string, assignmentId?: string): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/accept`, undefined, {
    params: assignmentId ? { assignmentId } : undefined,
  })
  return data
}

export const rejectLead = async (id: string): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/reject`)
  return data
}

export interface GenerateSaleDTO {
  // Sale information
  saleValue: number
  propertyId?: string
  notes?: string

  // Commission information
  propertyCommissionPercent?: number
  brokerCommissionPercent?: number
  bonus?: number
  vgv?: number
  saleDate?: string
  commissionDate?: string

  // Customer profile fields removed - no longer needed
  // Customer is created using basic lead data (Name, Email, PhoneNumber)
}

export const generateSaleFromLead = async (id: string, body: GenerateSaleDTO): Promise<any> => {
  const { data } = await api.post(`/leads/${id}/generate-sale`, body)
  return data
}

export interface UpdateLeadAnalysisDTO {
  gender?: string
  birthDate?: string | null
  city?: string
  hasDependents?: boolean | null
  monthlyIncome?: number | null
  employmentType?: string
  leadOrigin?: number
  analysisStatus?: number
  vgv?: string
  analysisNotes?: string
  analysisReferenceDate?: string
  builderName?: string
  projectName?: string
  cca?: string
  visitScheduled: boolean
  visitDate?: string
  visitDoneAt?: string
  closingScheduled: boolean
  closingDate?: string
  closingDoneAt?: string
}

export const updateLeadAnalysis = async (id: string, body: UpdateLeadAnalysisDTO): Promise<Lead> => {
  const { data } = await api.patch<Lead>(`/leads/${id}/analysis`, body)
  return data
}

export const addTagToLead = async (leadId: string, tagId: string): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${leadId}/tags/${tagId}`)
  return data
}

export const removeTagFromLead = async (leadId: string, tagId: string): Promise<Lead> => {
  const { data } = await api.delete<Lead>(`/leads/${leadId}/tags/${tagId}`)
  return data
}

export const setLeadTags = async (leadId: string, tagIds: string[]): Promise<Lead> => {
  const { data } = await api.put<Lead>(`/leads/${leadId}/tags`, { tagIds })
  return data
}

export const getPendingDiscardedLeads = async (): Promise<Lead[]> => {
  const { data } = await api.get<Lead[]>('/leads/discarded-pending')
  return data
}

export type LeadDiscardReason = 'WRONG_NUMBER' | 'OUT_OF_REGION' | 'ALREADY_PURCHASED' | 'BLOCKED_ME'

export interface DiscardLeadPayload {
  reason: LeadDiscardReason
  notes: string
}

export interface ReactivateDiscardedLeadPayload {
  pipelineStageId: string
  assignedBrokerId: string
}

export const discardLead = async (id: string, payload: DiscardLeadPayload): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/discard`, payload)
  return data
}

export const reactivateDiscardedLead = async (id: string, payload: ReactivateDiscardedLeadPayload): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/discarded/reactivate`, payload)
  return data
}

export const inactivateDiscardedLead = async (id: string, notes?: string): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/discarded/inactivate`, { notes })
  return data
}
