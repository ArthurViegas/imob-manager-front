import type { PipelineStage } from './pipelineStage'

export enum SaleStatus {
  Created = 0,
  ContractPreparation = 1,
  ContractSigned = 2,
  AwaitingCommission = 3,
  Completed = 4,
  Cancelled = 5,
}

export interface Sale {
  id: string
  leadId: string
  customerId: string
  propertyId: string
  brokerId?: string
  saleValue: number
  status: SaleStatus
  pipelineStageId: string
  pipelineStage: PipelineStage
  notes?: string
  organizationId: string
  customerName?: string
  propertyName?: string
  brokerName?: string
  companyName?: string
  leadName?: string
  createdAt: string
  updatedAt?: string
}

export const SALE_STATUS_LABELS: Record<SaleStatus, string> = {
  [SaleStatus.Created]: 'VENDA INICIADA',
  [SaleStatus.ContractPreparation]: 'CONTRATO EM ELABORAÇÃO',
  [SaleStatus.ContractSigned]: 'CONTRATO ASSINADO',
  [SaleStatus.AwaitingCommission]: 'AGUARDANDO COMISSÃO',
  [SaleStatus.Completed]: 'FINALIZADA',
  [SaleStatus.Cancelled]: 'CANCELADA',
}

export const SALE_STATUS_COLORS: Record<SaleStatus, string> = {
  [SaleStatus.Created]: '#1890ff',
  [SaleStatus.ContractPreparation]: '#fa8c16',
  [SaleStatus.ContractSigned]: '#52c41a',
  [SaleStatus.AwaitingCommission]: '#722ed1',
  [SaleStatus.Completed]: '#096dd9',
  [SaleStatus.Cancelled]: '#f5222d',
}
