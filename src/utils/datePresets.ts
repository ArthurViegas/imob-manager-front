import dayjs, { type Dayjs } from 'dayjs'

export type DatePresetKey = 'today' | 'last7Days' | 'thisMonth' | 'lastMonth'

type DatePresetDefinition = {
  key: DatePresetKey
  label: string
  range: () => [Dayjs, Dayjs]
}

// Ranges are computed on demand (never at module load) so "Hoje" always
// means the current day, even when the tab stays open past midnight.
const DATE_PRESETS: DatePresetDefinition[] = [
  {
    key: 'today',
    label: 'Hoje',
    range: () => [dayjs().startOf('day'), dayjs().endOf('day')],
  },
  {
    key: 'last7Days',
    label: 'Últimos 7 dias',
    range: () => [dayjs().subtract(6, 'day').startOf('day'), dayjs().endOf('day')],
  },
  {
    key: 'thisMonth',
    label: 'Este mês',
    range: () => [dayjs().startOf('month'), dayjs().endOf('day')],
  },
  {
    key: 'lastMonth',
    label: 'Mês passado',
    range: () => {
      const previousMonth = dayjs().subtract(1, 'month')
      return [previousMonth.startOf('month'), previousMonth.endOf('month')]
    },
  },
]

// antd RangePicker `presets`: passing the function keeps each click fresh.
export const getDateRangePresets = (): { label: string; value: () => [Dayjs, Dayjs] }[] =>
  DATE_PRESETS.map(({ label, range }) => ({ label, value: range }))

export const resolveDatePreset = (key: DatePresetKey): [Dayjs, Dayjs] | undefined =>
  DATE_PRESETS.find((preset) => preset.key === key)?.range()

// Identifies which shortcut produced a selected range, so a persisted filter
// can be recomputed relative to "now" when the page is restored.
export const matchDatePreset = (start: Dayjs, end: Dayjs): DatePresetKey | undefined =>
  DATE_PRESETS.find((preset) => {
    const [presetStart, presetEnd] = preset.range()
    return start.isSame(presetStart, 'day') && end.isSame(presetEnd, 'day')
  })?.key

export const isDatePresetKey = (value: unknown): value is DatePresetKey =>
  typeof value === 'string' && DATE_PRESETS.some((preset) => preset.key === value)
