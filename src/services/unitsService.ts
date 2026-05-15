import api from './api'
import type { PagedResult } from '../interfaces/PagedResult'

export interface Unit {
  id: string
  propertyId: string
  unitNumber: string
  type: string
  area?: number
  parkingSpots?: number
  price?: number
  status?: string
  createdAt: string
  updatedAt?: string | null
}

export interface UnitsSearchParams {
  page?: number
  pageSize?: number
}

export const getUnitsByPropertyId = async (
  propertyId: string,
  params: UnitsSearchParams = {}
): Promise<PagedResult<Unit>> => {
  const requestedPageSize = params.pageSize ?? 15
  const pageSize = Math.min(requestedPageSize, 100)
  const { data } = await api.get<PagedResult<Unit>>('/units/by-property-id', {
    params: {
      propertyId,
      page: params.page ?? 1,
      pageSize,
    },
  })
  return data
}
