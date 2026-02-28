import api from './api'
import type { Company } from './companyService'

export interface Property {
  id: string
  name: string
  cnpj: string
  companyId: number
  company: Company
  status: boolean
}

export const getProperties = async (): Promise<Property[]> => {
  const { data } = await api.get<Property[]>('/properties')
  return data
}

export const getPropertiesByCompany = async (companyId: string): Promise<Property[]> => {
  const { data } = await api.get<Property[]>(`/properties/by-company-id?companyId=${companyId}`)
  return data
}

export const createProperty = async (property: Omit<Property, 'id' | 'company'>) => {
  const { data } = await api.post('/properties', property)
  return data
}

export const updateProperty = async (id: string, property: Omit<Property, 'id' | 'company'>) => {
  const { data } = await api.put(`/properties/${id}`, property)
  return data
}
