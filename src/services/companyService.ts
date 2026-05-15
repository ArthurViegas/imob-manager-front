import api from './api'

export interface Company {
  id: string
  name: string
  cnpj: string
  isActive: boolean
  createdAt?: string
  updatedAt?: string | null
}

export const getCompanies = async (): Promise<Company[]> => {
  const { data } = await api.get<Company[]>('/companies')
  return data
}

export const createCompany = async (company: { name: string; cnpj: string; isActive: boolean }) => {
  const { data } = await api.post('/companies', company)
  return data
}

export const updateCompany = async (id: string, company: { name: string; cnpj: string; isActive: boolean }) => {
  const { data } = await api.put(`/companies/${id}`, company)
  return data
}

export const deleteCompany = async (id: string): Promise<void> => {
  await api.delete(`/companies/${id}`)
}
