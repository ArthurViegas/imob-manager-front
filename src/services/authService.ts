import axios, { type AxiosResponse } from 'axios'
import type { AuthResponse } from '../types/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7121/api',
  headers: {
    'Content-Type': 'application/json',

  },
})

export interface LoginPayload {
  tenantSlug: string
  email: string
  password: string
}

export const login = async (payload: LoginPayload): Promise<AuthResponse> => {
  try {
    const { data } = await api.post<AuthResponse>('/Auth', payload)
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

// Exemplo de recuperação de senha
export const recoverPassword = async (email: string): Promise<{ message: string }> => {
  try {
      const { data }: AxiosResponse<{ message: string }> = await api.post('/auth/recover', { email })
  return data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Erro recuperação de senha:', error.response?.data);
    }
    throw error;
  }

}