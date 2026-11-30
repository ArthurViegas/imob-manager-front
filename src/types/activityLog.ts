export interface ActivityLogEntry {
  id: string
  entityType: string
  entityId: string
  action: string
  fieldName?: string | null
  oldValue?: string | null
  newValue?: string | null
  actorId?: string | null
  actorName?: string | null
  actorSource: string
  metadataJson?: string | null
  occurredAt: string
}

export interface ActivityLogPage {
  items: ActivityLogEntry[]
  page: number
  pageSize: number
  totalCount: number
}
