import api from './api'
import dayjs from 'dayjs'
import type {
  CampaignDashboardFilters,
  CampaignDashboardOverview,
  CampaignDashboardBrokerOption,
  CampaignLeadDetailsPage,
} from '../types/campaignDashboard'

function buildQueryString(params: CampaignDashboardFilters & { page?: number; pageSize?: number }): string {
  const query = new URLSearchParams()

  if (params.startDate) {
    query.append('startDate', dayjs(params.startDate).startOf('day').toISOString())
  }

  if (params.endDate) {
    query.append('endDate', dayjs(params.endDate).endOf('day').toISOString())
  }

  if (params.campaignName) {
    query.append('campaignName', params.campaignName)
  }

  if (params.adSetName) {
    query.append('adSetName', params.adSetName)
  }

  if (params.adName) {
    query.append('adName', params.adName)
  }

  if (params.integrationOwnerId) {
    query.append('integrationOwnerId', params.integrationOwnerId)
  }

  if (params.assignedBrokerId) {
    query.append('assignedBrokerId', params.assignedBrokerId)
  }

  if (params.page !== undefined) {
    query.append('page', params.page.toString())
  }

  if (params.pageSize !== undefined) {
    query.append('pageSize', params.pageSize.toString())
  }

  return query.toString()
}

export const getCampaignDashboardBrokers = async (): Promise<CampaignDashboardBrokerOption[]> => {
  const { data } = await api.get<CampaignDashboardBrokerOption[]>('/campaigns-dashboard/brokers')
  return data
}

export const getCampaignDashboardOverview = async (
  params: CampaignDashboardFilters
): Promise<CampaignDashboardOverview> => {
  const qs = buildQueryString(params)
  const { data } = await api.get<CampaignDashboardOverview>(
    `/campaigns-dashboard/overview?${qs}`
  )
  return data
}

export const getCampaignLeadDetails = async (
  params: CampaignDashboardFilters,
  page: number,
  pageSize: number
): Promise<CampaignLeadDetailsPage> => {
  const qs = buildQueryString({ ...params, page, pageSize })
  const { data } = await api.get<CampaignLeadDetailsPage>(
    `/campaigns-dashboard/leads?${qs}`
  )
  return data
}
