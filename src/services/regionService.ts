import api from './api'
import type { Region } from '../types/region'

export const listRegions = async (): Promise<Region[]> => {
  const { data } = await api.get<Region[]>('/regions')
  return data
}

export const getCurrentRegion = async (): Promise<Region | null> => {
  const { data } = await api.get<Region | null>('/regions/current')
  return data
}

export const createRegion = async (name: string): Promise<Region> => {
  const { data } = await api.post<Region>('/regions', { name })
  return data
}

export const joinRegion = async (regionId: string): Promise<Region> => {
  const { data } = await api.post<Region>('/regions/join', { regionId })
  return data
}
