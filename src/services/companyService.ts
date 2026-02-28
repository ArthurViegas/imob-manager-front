import api from './api'

export interface Company {
  id: string
  name: string
  cnpj: string
  status: boolean
}

export const getCompanies = async (): Promise<Company[]> => {
  const { data } = await api.get<Company[]>('/companies')
  return data
}

export const createCompany = async (company: { name: string; cnpj: string; status: boolean }) => {
  const { data } = await api.post('/companies', company)
  return data
}

export const updateCompany = async (id: string, company: { name: string; cnpj: string; status: boolean }) => {
  const { data } = await api.put(`/companies/${id}`, company)
  return data
}
