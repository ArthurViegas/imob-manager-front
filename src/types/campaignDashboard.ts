/**
 * Tipos para o Dashboard de Campanhas/Anúncios
 *
 * Estrutura consolidada com:
 * - KPIs principais
 * - Agregações por campanha
 * - Agregações por conjunto de anúncios
 * - Agregações por anúncio
 * - Detalhes paginados de leads
 */

export interface CampaignDashboardFilters {
  startDate: Date | null
  endDate: Date | null
  campaignName?: string
  adSetName?: string
  adName?: string
  integrationOwnerId?: string
  assignedBrokerId?: string
  organizationId?: string
}

export interface CampaignDashboardBrokerOption {
  id: string
  name: string
}

export interface CampaignDashboardKPI {
  totalCampaigns: number
  totalAdSets: number
  totalAds: number
  totalLeads: number
  convertedLeads: number
  lostLeads: number
  conversionRate: number
}

export interface CampaignMetric {
  campaignName: string
  totalLeads: number
  convertedLeads: number
  lostLeads: number
  conversionRate: number
}

export interface AdSetMetric {
  adSetName: string
  campaignName: string
  totalLeads: number
  convertedLeads: number
  lostLeads: number
  conversionRate: number
}

export interface AdMetric {
  adName: string
  adSetName: string
  campaignName: string
  totalLeads: number
  convertedLeads: number
  lostLeads: number
  conversionRate: number
}

export interface LeadCampaignDetail {
  id: string
  name: string
  email?: string
  phoneNumber?: string
  source: number
  sourceRaw?: string
  campaignName?: string
  adSetName?: string
  adName?: string
  formId?: string
  saleId?: string
  isLost: boolean
  pipelineStageName?: string
  createdAt: string
}

export interface CampaignLeadDetailsPage {
  total: number
  page: number
  pageSize: number
  pageCount: number
  items: LeadCampaignDetail[]
}

export interface CampaignDashboardOverview {
  kpis: CampaignDashboardKPI
  campaignAggregation: CampaignMetric[]
  adSetAggregation: AdSetMetric[]
  adAggregation: AdMetric[]
  chartDescriptions?: Record<string, string>
}
