export interface EntryPeriodFilter {
  startDate?: string
  endDate?: string
}

export interface LeadDateFilter extends EntryPeriodFilter {
  analysisStartDate?: string
  analysisEndDate?: string
}
