import api from './api'
import { PipelineStage } from '../types/pipelineStage'

export const getPipelineStages = async (): Promise<PipelineStage[]> => {
  const { data } = await api.get<PipelineStage[]>('/pipeline-stages')
  return data
}

export const createPipelineStage = async (name: string, color: string): Promise<PipelineStage> => {
  const { data } = await api.post<PipelineStage>('/pipeline-stages', { name, color })
  return data
}

export const updatePipelineStage = async (id: string, name: string, color: string): Promise<PipelineStage> => {
  const { data } = await api.put<PipelineStage>(`/pipeline-stages/${id}`, { name, color })
  return data
}

export const deletePipelineStage = async (id: string): Promise<void> => {
  await api.delete(`/pipeline-stages/${id}`)
}

export const reorderPipelineStages = async (orderedStageIds: string[]): Promise<PipelineStage[]> => {
  const { data } = await api.post<PipelineStage[]>('/pipeline-stages/reorder', { orderedStageIds })
  return data
}
