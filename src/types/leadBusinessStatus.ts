export interface LeadBusinessStatus {
  id: string
  code: string
  name: string
  order: number
}

export interface LeadBusinessStatusHistoryEntry {
  id: string
  fromBusinessStatusId?: string | null
  fromBusinessStatusName?: string | null
  toBusinessStatusId?: string | null
  toBusinessStatusName?: string | null
  changedById?: string | null
  changedByName?: string | null
  changedAt: string
}
