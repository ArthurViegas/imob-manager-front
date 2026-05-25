import api from './api'
import type { PropertyTypology, PropertyTypologyInput } from './propertyService'

export const addTypology = async (
  propertyId: string,
  payload: PropertyTypologyInput,
): Promise<PropertyTypology> => {
  const { data } = await api.post<PropertyTypology>(`/properties/${propertyId}/typologies`, payload)
  return data
}

export const updateTypology = async (
  propertyId: string,
  typologyId: string,
  payload: PropertyTypologyInput,
): Promise<PropertyTypology> => {
  const { data } = await api.put<PropertyTypology>(
    `/properties/${propertyId}/typologies/${typologyId}`,
    payload,
  )
  return data
}

export const deleteTypology = async (propertyId: string, typologyId: string): Promise<void> => {
  await api.delete(`/properties/${propertyId}/typologies/${typologyId}`)
}
