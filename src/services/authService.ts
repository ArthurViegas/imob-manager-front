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
    const { data } = await api.post<AuthResponse>('/Auth', payload);
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Erro login:', error);
    }
    throw error;
  }
};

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