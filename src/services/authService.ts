import axios from 'axios'
import type { AuthResponse } from '../types/auth'
import type { AvailableOrganization } from '../types/region'
import authenticatedApi from './api'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7121/api',
})

export interface LoginPayload {
  email: string
  password: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  email: string
  code: string
  newPassword: string
  confirmPassword: string
}

export interface AcceptInvitePayload {
  token: string
  email: string
  password: string
  confirmPassword: string
  photo?: File | null
}

export interface OrganizationRegistrationLinkPreview {
  valid: boolean
  organizationName?: string
  expiresAt?: string
}

export interface RegisterWithOrganizationLinkPayload {
  token: string
  name: string
  email: string
  phoneNumber: string
  creci?: string
  password: string
  confirmPassword: string
  photo?: File | null
}

export interface AuthHealthResponse {
  status: string
  environment: string
  serverDateTime: string
  version?: string | null
}

export const login = async (payload: LoginPayload): Promise<AuthResponse> => {
  try {
    const { data } = await api.post<AuthResponse>('/auth', payload)
    return data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const apiMessage = (error.response?.data as { message?: string })?.message
      const friendlyMessage = apiMessage ?? 'Não foi possível realizar o login. Verifique as credenciais e tente novamente.'
      console.error('Erro login:', error.response?.data ?? error.message)
      throw new Error(friendlyMessage)
    }
    throw error
  }
}

export const requestPasswordReset = async (payload: ForgotPasswordPayload): Promise<{ message: string }> => {
  try {
    const { data } = await api.post<{ message: string }>('/auth/forgot-password', payload)
    return data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const apiMessage = (error.response?.data as { message?: string })?.message
      const friendlyMessage = apiMessage ?? 'Não foi possível solicitar a redefinição de senha.'
      console.error('Erro ao solicitar redefinição de senha:', error.response?.data ?? error.message)
      throw new Error(friendlyMessage)
    }
    throw error
  }
}

export const resetPassword = async (payload: ResetPasswordPayload): Promise<AuthResponse> => {
  try {
    const { data } = await api.post<AuthResponse>('/auth/reset-password', payload)
    return data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const apiMessage = (error.response?.data as { message?: string })?.message
      const friendlyMessage = apiMessage ?? 'Não foi possível redefinir a senha. Verifique o código e tente novamente.'
      console.error('Erro ao redefinir senha:', error.response?.data ?? error.message)
      throw new Error(friendlyMessage)
    }
    throw error
  }
}

export const validateOrganizationRegistrationLink = async (token: string): Promise<OrganizationRegistrationLinkPreview> => {
  const { data } = await api.get<OrganizationRegistrationLinkPreview>(`/auth/organization-registration-link/${encodeURIComponent(token)}`)
  return data
}

export const registerWithOrganizationLink = async (payload: RegisterWithOrganizationLinkPayload): Promise<AuthResponse> => {
  try {
    const formData = new FormData()
    formData.append('token', payload.token)
    formData.append('name', payload.name)
    formData.append('email', payload.email)
    formData.append('phoneNumber', payload.phoneNumber)
    if (payload.creci) formData.append('creci', payload.creci)
    formData.append('password', payload.password)
    formData.append('confirmPassword', payload.confirmPassword)
    if (payload.photo) formData.append('photo', payload.photo, payload.photo.name)

    const { data } = await api.post<AuthResponse>('/auth/register-with-organization-link', formData)
    return data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const apiMessage = (error.response?.data as { message?: string })?.message
      throw new Error(apiMessage ?? 'Não foi possível concluir o cadastro. Verifique os dados e o link.')
    }
    throw error
  }
}

export const getAvailableOrganizations = async (): Promise<AvailableOrganization[]> => {
  const { data } = await authenticatedApi.get<AvailableOrganization[]>('/auth/available-organizations')
  return data
}

export const switchOrganization = async (organizationId: string): Promise<AuthResponse> => {
  const { data } = await authenticatedApi.post<AuthResponse>('/auth/switch-organization', { organizationId })
  return data
}

export const getAuthHealth = async (): Promise<AuthHealthResponse> => {
  const { data } = await api.get<AuthHealthResponse>('/auth/health')
  return data
}

export const acceptInvite = async (payload: AcceptInvitePayload): Promise<AuthResponse> => {
  try {
    const formData = new FormData()
    formData.append('token', payload.token)
    formData.append('email', payload.email)
    formData.append('password', payload.password)
    formData.append('confirmPassword', payload.confirmPassword)
    if (payload.photo) formData.append('photo', payload.photo, payload.photo.name)

    const { data } = await api.post<AuthResponse>('/auth/accept-invite', formData)
    return data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const apiMessage = (error.response?.data as { message?: string })?.message
      const friendlyMessage = apiMessage ?? 'Não foi possível aceitar o convite. Verifique o link e tente novamente.'
      console.error('Erro ao aceitar convite:', error.response?.data ?? error.message)
      throw new Error(friendlyMessage)
    }
    throw error
  }
}