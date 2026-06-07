import api from './api'
import type { ProviderAccount } from '../types/providerAccount'

export interface Company {
  id: string
  name: string
  cnpj: string
  isActive: boolean
  enableScraping: boolean
  websiteUrl?: string | null
  createdAt?: string
  updatedAt?: string | null
  providerAccounts?: ProviderAccount[]
}

export const getCompanies = async (): Promise<Company[]> => {
  const { data } = await api.get<Company[]>('/companies')
  return data
}

export interface CompanyPayload {
  name: string
  cnpj: string
  isActive: boolean
  enableScraping: boolean
  websiteUrl?: string | null
}

export const createCompany = async (company: CompanyPayload) => {
  const { data } = await api.post('/companies', company)
  return data
}

export const updateCompany = async (id: string, company: CompanyPayload) => {
  const { data } = await api.put(`/companies/${id}`, company)
  return data
}

export const deleteCompany = async (id: string): Promise<void> => {
  await api.delete(`/companies/${id}`)
}
