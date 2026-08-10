import api from './api'
import { PipelineStage } from '../types/pipelineStage'
import { PipelineType } from '../types/pipelineType'

export const getPipelineStages = async (): Promise<PipelineStage[]> => {
  const { data } = await api.get<PipelineStage[]>('/pipeline-stages')
  return data
}

export const getPipelineStagesByType = async (pipelineType: PipelineType): Promise<PipelineStage[]> => {
  const { data } = await api.get<PipelineStage[]>('/pipeline-stages/by-type', { params: { pipelineType } })
  return data
}

export const createPipelineStage = async (name: string, color: string, pipelineType: PipelineType): Promise<PipelineStage> => {
  const pipelineTypeValue = pipelineType === PipelineType.Sale ? 1 : 0
  const { data } = await api.post<PipelineStage>('/pipeline-stages', { name, color, pipelineType: pipelineTypeValue })
  return data
}

export const updatePipelineStage = async (id: string, name: string, color: string): Promise<PipelineStage> => {
  const { data } = await api.put<PipelineStage>(`/pipeline-stages/${id}`, { name, color })
  return data
}

export const deletePipelineStage = async (id: string): Promise<void> => {
  await api.delete(`/pipeline-stages/${id}`)
}

export const reorderPipelineStages = async (orderedStageIds: string[], pipelineType: PipelineType): Promise<PipelineStage[]> => {
  const pipelineTypeValue = pipelineType === PipelineType.Sale ? 1 : 0
  const { data } = await api.post<PipelineStage[]>('/pipeline-stages/reorder', { orderedStageIds, pipelineType: pipelineTypeValue })
  return data
}
