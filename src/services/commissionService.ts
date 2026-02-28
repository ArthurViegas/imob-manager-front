import api from './api'
import type { User } from '../types/auth'
import type { Property } from './propertyService'
import type { Customer } from './customerService'
import type { PagedResult } from '../interfaces/PagedResult'
import type { CommissionSearchParameter } from '../interfaces/CommissionSearchParameter'

export interface Commission {
  id: string
  userId: number
  user: User
  propertyId: number
  property: Property
  customerId: number
  customer: Customer
  vgv: number
  brokerCommissionPercent: number
  propertyCommissionPercent: number
  saleCommission: number
  brokerCommission: number
  realStateCommission: number
  status: boolean
}

export const getCommissions = async (
  params: CommissionSearchParameter = { page: 1, pageSize: 10, orderBy: 'CREATEDAT', isDesc: true }
): Promise<PagedResult<Commission>> => {
  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page.toString())
  if (params.pageSize) query.append('pageSize', params.pageSize.toString())
  if (params.orderBy) query.append('orderBy', params.orderBy)
  if (params.isDesc !== undefined) query.append('isDesc', params.isDesc ? 'true' : 'false')
  if (params.name) query.append('name', params.name)
  if (params.email) query.append('email', params.email)
  const { data } = await api.get<PagedResult<Commission>>(`/commissions?${query.toString()}`)
  return data;
}

export const createCommission = async (commission: Omit<Commission, 'id' | 'user' | 'property' | 'customer'>) => {
  const { data } = await api.post('/commissions', commission)
  return data;
}

export const updateCommission = async (commission: Omit<Commission, 'id' | 'user' | 'property' | 'customer'>) => {
  const { data } = await api.put(`/commissions`, commission)
  return data;
}
