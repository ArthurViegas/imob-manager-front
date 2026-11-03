import api from './api'
import type { AxiosResponse } from 'axios'
import type { LeadDateFilter } from '../types/dateFilter'

export type ReportExportFormat = 'xlsx' | 'pdf'

export interface LeadReportExportFilters extends LeadDateFilter {
  search?: string
  // Business origin code from the "Origem do Lead" catalog (LEAD_ORIGIN_OPTIONS).
  origin?: string | null
  assignedBrokerIds?: string[]
  pipelineStageId?: string | null
  visitFilter?: 'scheduled' | 'done'
  closingFilter?: 'scheduled' | 'done'
  qualificationFilter?: 'qualified' | 'notQualified'
  tagIds?: string[]
}

export interface SaleReportExportFilters extends LeadDateFilter {
  search?: string
  customerName?: string
  propertyName?: string
  brokerName?: string
  pipelineStageId?: string | null
}

const buildParams = (filters: Record<string, unknown>) => {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, String(item)))
    } else if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  })
  return params
}

const downloadResponse = (response: AxiosResponse<Blob>, fallbackFileName: string) => {
  const disposition = response.headers['content-disposition']?.toString()
  const encodedName = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  const plainName = disposition?.match(/filename="?([^";]+)"?/i)?.[1]
  const fileName = encodedName ? decodeURIComponent(encodedName) : plainName ?? fallbackFileName
  const url = window.URL.createObjectURL(response.data)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

export const downloadLeadsReport = async (format: ReportExportFormat, filters: LeadReportExportFilters): Promise<void> => {
  const response = await api.get<Blob>('/leads/export', {
    params: buildParams({ format, ...filters }),
    responseType: 'blob',
  })
  downloadResponse(response, `leads.${format}`)
}

export const downloadSalesReport = async (format: ReportExportFormat, filters: SaleReportExportFilters): Promise<void> => {
  const response = await api.get<Blob>('/Sales/export', {
    params: buildParams({ format, ...filters }),
    responseType: 'blob',
  })
  downloadResponse(response, `vendas.${format}`)
}
