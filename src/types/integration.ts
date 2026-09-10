/**
 * Integration Token Types
 */

export interface IntegrationTokenGenerateResponse {
  token: string
  generatedAt: string
  version: number
}

export interface IntegrationTokenInfo {
  version: number
  generatedAt: string
  generatedByUserName: string
  generatedByUserEmail: string
}

export interface WebhookField {
  name: string
  type: string
  required: boolean
  description: string
}
