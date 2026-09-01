import axios, { type AxiosResponse } from 'axios'
import type { AuthResponse } from '../types/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7121/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

export interface LoginPayload {
  tenantSlug: string
  email: string
  password: string
}

export interface ForgotPasswordPayload {
  email: string
  tenantSlug: string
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

export const acceptInvite = async (payload: AcceptInvitePayload): Promise<AuthResponse> => {
  try {
    const { data } = await api.post<AuthResponse>('/auth/accept-invite', payload)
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