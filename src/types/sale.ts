import type { PipelineStage } from './pipelineStage'
import type { Commission } from '../services/commissionService'
import type { Tag } from './tag'

export interface Sale {
  id: string
  leadId: string
  customerId: string
  propertyId?: string
  brokerId?: string
  saleValue: number
  pipelineStageId: string
  pipelineStage: PipelineStage | null
  notes?: string
  organizationId: string
  customerName?: string
  propertyName?: string
  brokerName?: string
  companyName?: string
  leadName?: string
  commission?: Commission
  hasCommission?: boolean
  // Commission-related properties (moved from Commission entity)
  vgv?: number
  propertyCommissionPercent?: number
  brokerCommissionPercent?: number
  bonus?: number
  createdAt: string
  saleDate?: string
  stageEnteredAt?: string
  tags?: Tag[]
  updatedAt?: string
}

export const getSalePersonName = (sale: Sale): string | undefined =>
  sale.leadName ?? sale.customerName
