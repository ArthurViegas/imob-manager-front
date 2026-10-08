export interface CreateIntegrationTokenPayload {
  name: string
}

export interface IntegrationTokenListItem {
  id: string
  name: string
  tokenIdentifier: string
  ownerProfileType: 'ADMIN' | 'BROKER' | string
  createdAt: string
  lastUsedAt: string | null
  revokedAt: string | null
  isActive: boolean
}

export interface IntegrationTokenCreateResponse {
  id: string
  name: string
  token: string
  tokenIdentifier: string
  ownerProfileType: 'ADMIN' | 'BROKER' | string
  createdAt: string
}

export interface IntegrationTokenRevealResponse {
  id: string
  name: string
  token: string
}

export interface WebhookField {
  name: string
  type: string
  required: boolean
  description: string
}
