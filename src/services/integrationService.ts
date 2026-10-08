import api from './api'
import {
  CreateIntegrationTokenPayload,
  IntegrationTokenCreateResponse,
  IntegrationTokenListItem,
  IntegrationTokenRevealResponse,
} from '../types/integration'

export const integrationService = {
  async listTokens(): Promise<IntegrationTokenListItem[]> {
    const response = await api.get<IntegrationTokenListItem[]>('/auth/integration-tokens')
    return response.data
  },

  async createToken(data: CreateIntegrationTokenPayload): Promise<IntegrationTokenCreateResponse> {
    const response = await api.post<IntegrationTokenCreateResponse>('/auth/integration-tokens', data)
    return response.data
  },

  async revealToken(id: string): Promise<IntegrationTokenRevealResponse> {
    const response = await api.get<IntegrationTokenRevealResponse>(
      `/auth/integration-tokens/${id}/reveal`,
    )
    return response.data
  },

  async revokeToken(id: string): Promise<void> {
    await api.post(`/auth/integration-tokens/${id}/revoke`)
  },
}
