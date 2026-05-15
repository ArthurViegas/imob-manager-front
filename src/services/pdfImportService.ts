import api from './api'
import type { Unit } from './unitsService'

export interface UnitImportResult {
  propertyId: string
  extractedCount: number
  units: Unit[]
}

export const importUnitsFromPdf = async (cnpj: string, file: File): Promise<UnitImportResult> => {
  const formData = new FormData()
  formData.append('Cnpj', cnpj)
  formData.append('File', file)

  const { data } = await api.post<UnitImportResult>('/pdfimport', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return data
}
