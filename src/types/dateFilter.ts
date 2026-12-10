// Which lead date the period filter applies to (mirrors the backend
// LeadDateFilterType enum, bound by name from the query string).
// - Created: lead entry date (ReceivedAt, falling back to CreatedAt)
// - Moved: last pipeline movement (StageEnteredAt)
export type LeadDateFilterType = 'Created' | 'Moved'

export interface EntryPeriodFilter {
  startDate?: string
  endDate?: string
}

export interface LeadDateFilter extends EntryPeriodFilter {
  analysisStartDate?: string
  analysisEndDate?: string
  dateType?: LeadDateFilterType
}
