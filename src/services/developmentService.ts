import api from './api'
import type { Company } from './companyService'

export interface Development {
  id: string
  name: string
  cnpj: string
  companyId: number
  company: Company
  commissionPercent: number
  status: boolean
}

export const getDevelopments = async (): Promise<Development[]> => {
  const { data } = await api.get<Development[]>('/developments')
  return data
}

export const createDevelopment = async (development: Omit<Development, 'id' | 'company'>) => {
  const { data } = await api.post('/developments', development)
  return data
}

export const updateDevelopment = async (id: string, development: Omit<Development, 'id' | 'company'>) => {
  const { data } = await api.put(`/developments/${id}`, development)
  return data
}
