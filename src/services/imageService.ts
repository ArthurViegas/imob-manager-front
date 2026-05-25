import api from './api'
import type { PropertyImage } from './propertyService'

export const uploadPropertyImage = async (
  propertyId: string,
  file: File
): Promise<PropertyImage> => {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await api.post<PropertyImage>(
    `/properties/${propertyId}/images`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  )
  return data
}

export const bulkUploadPropertyImages = async (
  propertyId: string,
  files: File[]
): Promise<PropertyImage[]> => {
  const formData = new FormData()
  files.forEach((file) => {
    formData.append('files', file)
  })

  const { data } = await api.post<PropertyImage[]>(
    `/properties/${propertyId}/images/bulk`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  )
  return data
}

export const deletePropertyImage = async (
  propertyId: string,
  imageId: string
): Promise<void> => {
  await api.delete(`/properties/${propertyId}/images/${imageId}`)
}

export const reorderPropertyImages = async (
  propertyId: string,
  items: { id: string; sortOrder: number }[]
): Promise<void> => {
  await api.put(`/properties/${propertyId}/images/reorder`, { items })
}
