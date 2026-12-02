const NIGHT_START_HOUR = 22
const NIGHT_END_HOUR = 8
const TIME_ZONE = 'America/Sao_Paulo'

// Janela noturna (22h-08h, America/Sao_Paulo) em que os kanbans não fazem
// polling automático — a atualização fica apenas manual.
export const isNightWindow = (date: Date = new Date()): boolean => {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TIME_ZONE,
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(date)
  )
  return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR
}
