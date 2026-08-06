export interface PipelineStage {
  id: string
  name: string
  color: string
  order: number
  isMandatory: boolean
  createdAt: string
  updatedAt?: string
}
