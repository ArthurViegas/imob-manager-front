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

export const createUser = async (user: { name: string; email: string; password?: string; profileType: number; phoneNumber?: string; creci?: string }) => {
  const { data } = await api.post('/user', user)
  return data
}

export const updateUser = async (id: string | number, user: { name: string; email: string; password?: string; profileType: number; phoneNumber?: string; creci?: string }) => {
  const { data } = await api.put(`/user/${id}`, user)
  return data
}

export const deleteUser = async (id: string | number): Promise<void> => {
  await api.delete(`/user/${id}`)
}

export const changePassword = async (currentPassword: string, newPassword: string, confirmPassword: string): Promise<{ message: string }> => {
  const { data } = await api.post<{ message: string }>('/user/change-password', {
    currentPassword,
    newPassword,
    confirmPassword,
  })
  return data
}

export interface OrganizationRegistrationLink {
  url: string
  expiresAt: string
  organizationName: string
}

export const generateOrganizationRegistrationLink = async (): Promise<OrganizationRegistrationLink> => {
  const { data } = await api.post<OrganizationRegistrationLink>('/organization-registration-links')
  return data
}

export const getCurrentOrganizationRegistrationLink = async (): Promise<OrganizationRegistrationLink | null> => {
  const response = await api.get<OrganizationRegistrationLink | null>('/organization-registration-links/current')
  return response.status === 204 || !response.data?.url ? null : response.data
}

export const revokeOrganizationRegistrationLink = async (): Promise<void> => {
  await api.delete('/organization-registration-links/current')
}

export const resendInvite = async (userId: string | number): Promise<{ message: string }> => {
  const { data } = await api.post<{ message: string }>(`/user/${userId}/resend-invite`, {})
  return data
}

export const updateProfile = async (profile: {
  name: string
  email: string
  phoneNumber?: string
  creci?: string
}): Promise<User> => {
  const { data } = await api.put<User>('/user/profile', profile)
  return data
}
