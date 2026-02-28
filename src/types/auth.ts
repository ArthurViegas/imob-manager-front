export interface User {
  id: number
  name: string
  email: string
  profileType: ProfileType
  status: boolean
}

export enum ProfileType {
  ADMIN = 1,
  BROKER = 2,
}

export interface AuthResponse {
  token: string
  user: User
}