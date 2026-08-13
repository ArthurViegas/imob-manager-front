import api from './api'
import type { DriveFolder, DriveFile, CreateDriveFolderDTO, UpdateDriveFolderDTO, UpdateDriveFileDTO } from '../types/drive'

export interface DriveProviderResponse {
  provider: 'R2' | 'GoogleDrive' | string
}

export const getDriveFolders = async (organizationId: string, parentFolderId?: string): Promise<DriveFolder[]> => {
  const params: Record<string, string> = { organizationId }
  if (parentFolderId) params.parentFolderId = parentFolderId
  const { data } = await api.get<DriveFolder[]>('/drive/folders', { params })
  return data
}

export const searchDriveFolders = async (organizationId: string, searchTerm: string): Promise<DriveFolder[]> => {
  const { data } = await api.get<DriveFolder[]>('/drive/folders/search', {
    params: { organizationId, searchTerm }
  })
  return data
}

export const getDriveFolderById = async (folderId: string): Promise<DriveFolder> => {
  const { data } = await api.get<DriveFolder>(`/drive/folders/${folderId}`)
  return data
}

export const createDriveFolder = async (organizationId: string, dto: CreateDriveFolderDTO): Promise<DriveFolder> => {
  const { data } = await api.post<DriveFolder>(`/drive/folders?organizationId=${organizationId}`, dto)
  return data
}

export const updateDriveFolder = async (folderId: string, dto: UpdateDriveFolderDTO): Promise<DriveFolder> => {
  const { data } = await api.put<DriveFolder>(`/drive/folders/${folderId}`, dto)
  return data
}

export const deleteDriveFolder = async (folderId: string): Promise<void> => {
  await api.delete(`/drive/folders/${folderId}`)
}

export const getDriveFiles = async (organizationId: string, folderId?: string): Promise<DriveFile[]> => {
  const params: Record<string, string> = { organizationId }
  if (folderId) params.folderId = folderId
  const { data } = await api.get<DriveFile[]>('/drive/files', { params })
  return data
}

export const searchDriveFiles = async (organizationId: string, searchTerm: string): Promise<DriveFile[]> => {
  const { data } = await api.get<DriveFile[]>('/drive/files/search', { params: { organizationId, searchTerm } })
  return data
}

export const filterDriveFilesByContentType = async (organizationId: string, contentType: string): Promise<DriveFile[]> => {
  const { data } = await api.get<DriveFile[]>('/drive/files/filter', { params: { organizationId, contentType } })
  return data
}

export const getDriveFileById = async (fileId: string): Promise<DriveFile> => {
  const { data } = await api.get<DriveFile>(`/drive/files/${fileId}`)
  return data
}

export const downloadDriveFile = async (fileId: string): Promise<Blob> => {
  const { data } = await api.get(`/drive/files/${fileId}/download`, { responseType: 'blob' })
  return data
}

export const getDriveFileThumbnail = async (fileId: string): Promise<Blob> => {
  const { data } = await api.get(`/drive/files/${fileId}/thumbnail`, { responseType: 'blob' })
  return data
}

export const uploadDriveFile = async (organizationId: string, file: File, folderId?: string): Promise<DriveFile> => {
  const formData = new FormData()
  formData.append('file', file)
  const url = folderId ? `/drive/files?organizationId=${organizationId}&folderId=${folderId}` : `/drive/files?organizationId=${organizationId}`
  const { data } = await api.post<DriveFile>(url, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  return data
}

export const updateDriveFile = async (fileId: string, dto: UpdateDriveFileDTO): Promise<DriveFile> => {
  const { data } = await api.put<DriveFile>(`/drive/files/${fileId}`, dto)
  return data
}

export const deleteDriveFile = async (fileId: string): Promise<void> => {
  await api.delete(`/drive/files/${fileId}`)
}

export const getDriveProvider = async (): Promise<DriveProviderResponse> => {
  const { data } = await api.get<DriveProviderResponse>('/drive/files/provider')
  return data
}