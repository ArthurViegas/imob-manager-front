import axios, { type AxiosResponse } from 'axios'
import type { AuthResponse } from '../types/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7121/api',
  headers: {
    'Content-Type': 'application/json',

  },
})

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  try {
    console.log(api)
    const { data } = await api.post<AuthResponse>('/Auth', { 
      email, 
      password,
      "profileType": 1
    });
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