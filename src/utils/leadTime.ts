/**
 * Lead time helpers — convert a millisecond duration (remaining or elapsed)
 * into human-readable pt-BR text. Used by the acceptance countdown pill and
 * any other surface that needs lead-time display.
 *
 * Both functions take an absolute duration; negative inputs are clamped to 0
 * so a countdown never renders a negative value.
 */

const pad2 = (value: number) => String(value).padStart(2, '0')

const splitDuration = (ms: number) => {
  const totalSeconds = Math.max(0, Math.floor(Math.abs(ms) / 1000))
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

/**
 * Compact label for pills/badges: "2d 5h", "4h 23min", "12min 34s", "45s".
 */
export function formatTimeAmountShort(ms: number): string {
  const { days, hours, minutes, seconds } = splitDuration(ms)
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${pad2(minutes)}min`
  if (minutes > 0) return `${minutes}min ${pad2(seconds)}s`
  return `${seconds}s`
}

const pluralize = (value: number, singular: string, plural: string) =>
  `${value} ${value === 1 ? singular : plural}`

/**
 * Long pt-BR phrase for tooltips/messages: "2 dias e 5 horas",
 * "1 hora e 12 minutos", "45 minutos", "30 segundos".
 * Uses up to the two largest non-zero units joined by " e ".
 */
export function formatTimeAmountLong(ms: number): string {
  const { days, hours, minutes, seconds } = splitDuration(ms)
  const parts: string[] = []
  if (days > 0) parts.push(pluralize(days, 'dia', 'dias'))
  if (hours > 0) parts.push(pluralize(hours, 'hora', 'horas'))
  if (parts.length < 2 && minutes > 0) parts.push(pluralize(minutes, 'minuto', 'minutos'))
  if (parts.length === 0 && seconds > 0) parts.push(pluralize(seconds, 'segundo', 'segundos'))
  if (parts.length === 0) return '0 segundos'
  return parts.slice(0, 2).join(' e ')
}
