import api from './api'
import { IntegrationTokenGenerateResponse, IntegrationTokenInfo } from '../types/integration'

/**
 * Integration service for managing integration tokens
 */

export const integrationService = {
  /**
   * Generate a new integration token
   * Invalidates the previous token
   */
  async generateToken(): Promise<IntegrationTokenGenerateResponse> {
    const response = await api.post<IntegrationTokenGenerateResponse>(
      '/auth/integration-token/generate'
    )
    return response.data
  },

  /**
   * Get integration token metadata/info
   * Does not return the plaintext token
   */
  async getTokenInfo(): Promise<IntegrationTokenInfo | null> {
    try {
      const response = await api.get<IntegrationTokenInfo>('/auth/integration-token')
      return response.data
    } catch (error) {
      // 404 means no token configured yet
      if ((error as any)?.response?.status === 404) {
        return null
      }
      throw error
    }
  },
}
