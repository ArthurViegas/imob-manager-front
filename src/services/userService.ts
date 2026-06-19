import api from './api'
import type { User } from '../types/auth'

export const getUsers = async (): Promise<User[]> => {
  const { data } = await api.get<User[]>('/user')
  return data
}

export const getBrokers = async (): Promise<User[]> => {
  const { data } = await api.get<User[]>('/user/brokers')
  return data
}

export const createUser = async (user: { name: string; email: string; password: string; profileType: number }) => {
  const { data } = await api.post('/user', user)
  return data
}

export const updateUser = async (id: string | number, user: { name: string; email: string; password?: string; profileType: number }) => {
  const { data } = await api.put(`/user/${id}`, user)
  return data
}

export const deleteUser = async (id: string | number): Promise<void> => {
  await api.delete(`/user/${id}`)
}
