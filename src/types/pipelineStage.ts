import type { RequiredStageType } from './requiredStageType'

export interface PipelineStage {
  id: string
  name: string
  color: string
  order: number
  isMandatory: boolean
  pipelineType: string
  requiredStageType?: RequiredStageType | null
  createdAt: string
  updatedAt?: string
}
