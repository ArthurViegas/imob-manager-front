export interface User {
  id: string
  name: string
  email: string
  phoneNumber?: string
  creci?: string
  profileType: ProfileType
  status: boolean
  organizationId?: string
  photoUrl?: string | null
}

export enum ProfileType {
  ADMIN = 1,
  BROKER = 2,
  REGIONAL_MASTER = 4,
}

export interface TenantInfo {
  organizationId: string
  organizationSlug: string
  organizationName: string
}

export interface AuthResponse {
  token: string
  user: User
  tenant: TenantInfo
}
