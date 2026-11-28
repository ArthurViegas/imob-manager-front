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

// REGIONAL_MASTER has the same functional permissions as ADMIN in the API;
// only org-structural settings (e.g. region/group linking) are strict ADMIN.
export const isAdminEquivalent = (profileType?: ProfileType): boolean =>
  profileType === ProfileType.ADMIN || profileType === ProfileType.REGIONAL_MASTER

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
