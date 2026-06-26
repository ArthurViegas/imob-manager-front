import api from './api'
import type { User } from '../types/auth'
import type { Property } from './propertyService'
import type { Customer } from './customerService'
import type { PagedResult } from '../interfaces/PagedResult'
import type { CommissionSearchParameter } from '../interfaces/CommissionSearchParameter'

export enum PaymentStatus {
  Pending = 0,
  PartiallyPaid = 1,
  FullyPaid = 2,
}

export interface Commission {
  id: string
  saleId?: string
  userId: string
  user: User
  propertyId: string
  property: Property
  customerId: string
  customer: Customer
  vgv: number
  brokerCommissionPercent: number
  propertyCommissionPercent: number
  saleCommission: number
  brokerCommission: number
  realStateCommission: number
  bonus?: number
  status: boolean
  createdAt: string
  paymentStatus: PaymentStatus
  paidAmount: number
  remainingAmount: number
}

export const getCommissions = async (
  params: CommissionSearchParameter = { page: 1, pageSize: 10, orderBy: 'CREATEDAT', isDesc: true }
): Promise<PagedResult<Commission>> => {
  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page.toString())
  if (params.pageSize) query.append('pageSize', params.pageSize.toString())
  if (params.orderBy) query.append('orderBy', params.orderBy)
  if (params.isDesc !== undefined) query.append('isDesc', params.isDesc ? 'true' : 'false')
  if (params.customerName) query.append('customerName', params.customerName)
  if (params.brokerName) query.append('brokerName', params.brokerName)
  if (params.brokerId) query.append('brokerId', params.brokerId)
  if (params.companyName) query.append('companyName', params.companyName)
  if (params.propertyName) query.append('propertyName', params.propertyName)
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

export const deleteCommission = async (id: string): Promise<void> => {
  await api.delete(`/commissions/${id}`)
}

export interface GenerateCommissionFromSalePayload {
  userId?: string
  vgv?: number
  propertyCommissionPercent: number
  brokerCommissionPercent: number
  bonus?: number
}

export const generateCommissionFromSale = async (
  saleId: string,
  payload: GenerateCommissionFromSalePayload
): Promise<Commission> => {
  const { data } = await api.post<Commission>(`/commissions/from-sale/${saleId}`, payload)
  return data
}
