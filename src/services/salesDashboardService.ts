/**
 * Serviço de Dashboard de Vendas
 * 
 * Funções para chamar os endpoints da API:
 * - GET /api/sales-dashboard/overview
 * - GET /api/sales-dashboard/leads-demographics
 * - GET /api/sales-dashboard/sales-by-period
 */

import api from './api'
import dayjs from 'dayjs'
import type {
  SalesDashboardFilters,
  SalesDashboardOverview,
  LeadsDemographics,
  SalesProgression
} from '../types/salesDashboard'

/**
 * Constrói query string a partir dos filtros
 */
function buildQueryString(params: SalesDashboardFilters): string {
  const query = new URLSearchParams()

  if (params.startDate) {
    // Usar dayjs para evitar problema de timezone com toISOString()
    query.append('startDate', dayjs(params.startDate).format('YYYY-MM-DD'))
  }

  if (params.endDate) {
    // Usar dayjs para evitar problema de timezone com toISOString()
    query.append('endDate', dayjs(params.endDate).format('YYYY-MM-DD'))
  }

  if (params.brokerId) {
    query.append('brokerId', params.brokerId)
  }

  // Nota: organizationId é obtido do JWT no backend, não precisa ser passado na query
  // Mas se for passado, será ignorado pelo backend (segurança)

  return query.toString()
}

/**
 * Obtém visão consolidada do dashboard de vendas
 * 
 * Retorna em uma única requisição:
 * - KPIs (VGV, ticket médio, leads, clientes, vendas)
 * - Progressão de vendas por período
 * - Agregações (status, construtora, empreendimento, estágio)
 * 
 * @param params Filtros (startDate, endDate, brokerId, organizationId)
 * @returns Resposta consolidada do dashboard
 */
export const getSalesDashboardOverview = async (
  params: SalesDashboardFilters
): Promise<SalesDashboardOverview> => {
  const qs = buildQueryString(params)
  console.log('[Dashboard] Fetching overview with params:', params)
  console.log('[Dashboard] Query string:', qs)
  try {
    const { data } = await api.get<SalesDashboardOverview>(
      `/sales-dashboard/overview?${qs}`
    )
    console.log('[Dashboard] Overview response:', data)
    return data
  } catch (error) {
    console.error('[Dashboard] Error fetching overview:', error)
    throw error
  }
}

/**
 * Obtém dados demográficos agregados de leads
 * 
 * Retorna agregações de:
 * - Origem do lead
 * - Cidade
 * - Gênero
 * - Faixa de renda
 * - Tipo de emprego
 * - Faixa de idade
 * 
 * @param params Filtros (startDate, endDate, brokerId)
 * @returns Dados demográficos agregados
 */
export const getSalesLeadsDemographics = async (
  params: SalesDashboardFilters
): Promise<LeadsDemographics> => {
  const qs = buildQueryString(params)
  console.log('[Dashboard] Fetching demographics with params:', params)
  try {
    const { data } = await api.get<LeadsDemographics>(
      `/sales-dashboard/leads-demographics?${qs}`
    )
    console.log('[Dashboard] Demographics response:', data)
    return data
  } catch (error) {
    console.error('[Dashboard] Error fetching demographics:', error)
    throw error
  }
}

/**
 * Obtém progressão de vendas por período
 * 
 * Retorna série temporal de:
 * - Data do período
 * - Quantidade de vendas
 * - VGV total
 * - Comissões geradas
 * 
 * @param params Filtros (startDate, endDate, brokerId)
 * @returns Array de progressão por período
 */
export const getSalesByPeriod = async (
  params: SalesDashboardFilters
): Promise<SalesProgression[]> => {
  const qs = buildQueryString(params)
  const { data } = await api.get<SalesProgression[]>(
    `/sales-dashboard/sales-by-period?${qs}`
  )
  return data
}
