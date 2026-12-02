import api from './api'
import { Sale } from '../types/sale'
import type { EntryPeriodFilter } from '../types/dateFilter'

export interface UpdateSaleStatusDTO {
  pipelineStageId: string
}

export const getSales = async (period?: EntryPeriodFilter): Promise<Sale[]> => {
  const response = await api.get<Sale[]>('/Sales', {
    params: period?.startDate || period?.endDate ? period : undefined,
  })
  return response.data
}

export const getSaleById = async (id: string): Promise<Sale> => {
  const response = await api.get(`/Sales/${id}`)
  return response.data
}

export const updateSaleStatus = async (id: string, pipelineStageId: string): Promise<Sale> => {
  const response = await api.patch(`/Sales/${id}/status`, { pipelineStageId })
  return response.data
}

export interface UpdateSalePayload {
  propertyId?: string
  saleValue: number
  vgv?: number
  propertyCommissionPercent: number
  brokerCommissionPercent: number
  bonus?: number
  notes?: string
  saleDate?: string
}

export const updateSale = async (id: string, payload: UpdateSalePayload): Promise<Sale> => {
  const response = await api.patch(`/Sales/${id}`, payload)
  return response.data
}

export const deleteSale = async (id: string): Promise<void> => {
  await api.delete(`/Sales/${id}`)
}

export const generateCommissionFromSale = async (saleId: string, commissionData: any): Promise<any> => {
  const response = await api.post(`/Commissions/from-sale/${saleId}`, commissionData)
  return response.data
}

export const setSaleTags = async (saleId: string, tagIds: string[]): Promise<Sale> => {
  const { data } = await api.put<Sale>(`/Sales/${saleId}/tags`, { tagIds })
  return data
}
