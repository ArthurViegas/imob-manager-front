import api from './api'
import type { Tag } from '../types/tag'

export const getTags = async (): Promise<Tag[]> => {
  const { data } = await api.get<Tag[]>('/tags')
  return data
}

export const createTag = async (name: string, color: string, description?: string): Promise<Tag> => {
  const { data } = await api.post<Tag>('/tags', { name, color, description })
  return data
}

export const updateTag = async (id: string, name: string, color: string, description?: string): Promise<Tag> => {
  const { data } = await api.put<Tag>(`/tags/${id}`, { name, color, description })
  return data
}

export const deleteTag = async (id: string): Promise<void> => {
  await api.delete(`/tags/${id}`)
}
