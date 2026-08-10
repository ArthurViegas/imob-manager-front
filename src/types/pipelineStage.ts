export interface PipelineStage {
  id: string
  name: string
  color: string
  order: number
  isMandatory: boolean
  pipelineType: string
  createdAt: string
  updatedAt?: string
}
