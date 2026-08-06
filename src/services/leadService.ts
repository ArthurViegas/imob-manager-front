import api from './api'
import { Lead, LeadStatus } from '../types/lead'
import { CivilStatus } from './customerService'

export const getLeads = async (): Promise<Lead[]> => {
  const { data } = await api.get<Lead[]>('/leads')
  return data
}

export const getLeadById = async (id: string): Promise<Lead> => {
  const { data } = await api.get<Lead>(`/leads/${id}`)
  return data
}

export const createLead = async (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead> => {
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

export const convertLeadToCustomer = async (id: string): Promise<any> => {
  const { data } = await api.post(`/leads/${id}/convert`)
  return data
}

export const updateLeadStatus = async (id: string, status: LeadStatus): Promise<Lead> => {
  const { data } = await api.patch<Lead>(`/leads/${id}/status`, { status })
  return data
}

export const moveLeadToStage = async (id: string, pipelineStageId: string): Promise<Lead> => {
  const { data } = await api.patch<Lead>(`/leads/${id}/stage`, { pipelineStageId })
  return data
}

export const assignBroker = async (id: string, brokerId: string): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/assign`, { brokerId })
  return data
}

export const acceptLead = async (id: string): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/accept`)
  return data
}

export const rejectLead = async (id: string): Promise<Lead> => {
  const { data } = await api.post<Lead>(`/leads/${id}/reject`)
  return data
}

export interface GenerateSaleDTO {
  // Sale information
  saleValue: number
  propertyId: string
  notes?: string

  // Customer information (Lead Conversion). All optional: name/email/phoneNumber
  // let the broker correct Lead data before the Customer is created; the remaining
  // fields are the new Customer profile fields collected during conversion.
  name?: string
  email?: string
  phoneNumber?: string
  cpf?: string
  birthDate?: string
  civilStatus?: CivilStatus
  profession?: string
  employer?: string
  monthlyIncome?: number
  availableDownPayment?: number
  hasDependents?: boolean
  usesFGTS?: boolean
  isFirstProperty?: boolean
}

export const generateSaleFromLead = async (id: string, body: GenerateSaleDTO): Promise<any> => {
  const { data } = await api.post(`/leads/${id}/generate-sale`, body)
  return data
}

export interface UpdateLeadAnalysisDTO {
  gender?: number
  ageRange?: number
  city?: number
  incomeRange?: number
  employmentType?: number
  leadOrigin?: number
  priority?: number
  analysisStatus?: number
  vgv?: string
  analysisNotes?: string
  builderName?: string
  projectName?: string
  cca?: string
  visitScheduled: boolean
  visitDate?: string
  leadReceivedDate?: string
}

export const updateLeadAnalysis = async (id: string, body: UpdateLeadAnalysisDTO): Promise<Lead> => {
  const { data } = await api.patch<Lead>(`/leads/${id}/analysis`, body)
  return data
}

