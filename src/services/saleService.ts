import api from './api'
import { Sale } from '../types/sale'

export interface UpdateSaleStatusDTO {
  pipelineStageId: string
}

export const getSales = async (): Promise<Sale[]> => {
  const response = await api.get('/Sales')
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

export const generateCommissionFromSale = async (saleId: string, commissionData: any): Promise<any> => {
  const response = await api.post(`/Commissions/from-sale/${saleId}`, commissionData)
  return response.data
}
