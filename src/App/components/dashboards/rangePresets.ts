import dayjs from 'dayjs'

export interface RangeOption {
  label: string
  value: string
  days: number
}

export const RANGE_OPTIONS: RangeOption[] = [
  { label: 'Semana', value: 'week', days: 7 },
  { label: 'Mês', value: 'month', days: 30 },
  { label: 'Trimestre', value: 'quarter', days: 90 },
  { label: 'Semestre', value: 'semester', days: 180 },
]

export const resolveRangeDates = (days: number) => {
  const endDate = dayjs().endOf('day')
  const startDate = dayjs().subtract(days - 1, 'day').startOf('day')

  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  }
}
