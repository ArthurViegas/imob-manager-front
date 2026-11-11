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

export interface UserFormPayload {
  name: string
  email: string
  password?: string
  profileType: number
  status?: boolean
  phoneNumber?: string
  creci?: string
  photo?: File | null
}

const toUserFormData = (user: UserFormPayload): FormData => {
  const formData = new FormData()
  formData.append('name', user.name)
  formData.append('email', user.email)
  formData.append('profileType', String(user.profileType))
  if (user.status !== undefined) formData.append('status', String(user.status))
  if (user.password) formData.append('password', user.password)
  if (user.phoneNumber) formData.append('phoneNumber', user.phoneNumber)
  if (user.creci) formData.append('creci', user.creci)
  if (user.photo) formData.append('photo', user.photo, user.photo.name)
  return formData
}

export const createUser = async (user: UserFormPayload): Promise<User> => {
  const { data } = await api.post<User>('/user', toUserFormData(user))
  return data
}

export const updateUser = async (id: string | number, user: UserFormPayload): Promise<User> => {
  const { data } = await api.put<User>(`/user/${id}`, toUserFormData(user))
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

export const uploadProfilePhoto = async (photo: File): Promise<User> => {
  const formData = new FormData()
  formData.append('photo', photo, photo.name)
  const { data } = await api.post<User>('/user/profile/photo', formData)
  return data
}

export const removeProfilePhoto = async (): Promise<void> => {
  await api.delete('/user/profile/photo')
}
