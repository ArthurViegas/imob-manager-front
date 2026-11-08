export type StatusTagColor =
  | 'success'
  | 'processing'
  | 'warning'
  | 'error'
  | 'default'
  | 'blue'
  | 'purple'
  | 'magenta'
  | 'cyan'
  | (string & {})

const normalizeStatus = (value?: string) =>
  value
    ?.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export const getStatusTagColor = (value?: string): StatusTagColor => {
  const normalized = normalizeStatus(value)

  if (!normalized) return 'default'
  if (/^(ativo|active|disponivel|disponível|apto|aprovado|concluido|concluído|realizado|pago)$/.test(normalized)) {
    return 'success'
  }
  if (/^(inativo|inactive|cancelado|cancelada|perdido|perdida|falhou|failed|nao apto|não apto)$/.test(normalized)) {
    return 'error'
  }
  if (/^(pendente|pending|reservado|reservada|em analise|em análise|agendado|agendada|processado com aviso)$/.test(normalized)) {
    return 'warning'
  }
  if (/^(em andamento|em processo|processando|processado|contatado)$/.test(normalized)) {
    return 'processing'
  }

  return 'blue'
}

// One unique color per business status order. The catalog is ordered and
// stable, so each status keeps the same color across PDV, details, forms and
// filters — no two statuses share a color.
const BUSINESS_STATUS_COLORS: StatusTagColor[] = [
  '#1677ff', // 0 - Em Análise
  '#52c41a', // 1 - Aprovado
  '#faad14', // 2 - Aprovado Pendência
  '#2f54eb', // 3 - BACEN PP
  '#722ed1', // 4 - Condicionado Rating
  '#13c2c2', // 5 - Condicionado Comprometimento
  '#eb2f96', // 6 - Pendência Doc
  '#08979c', // 7 - Internalizado
  '#d4380d', // 8 - Restrição
  '#7cb305', // 9 - BACEN
  '#cf1322', // 10 - Reprovado
  '#fa541c', // 11 - Queda
  '#237804', // 12 - Vendido
  '#595959', // 13 - Perdido
  '#9254de', // 14 - Assinado CEF
]

export const getBusinessStatusTagColor = (order?: number): StatusTagColor => {
  if (order === undefined || order === null) return 'default'
  return BUSINESS_STATUS_COLORS[Math.max(0, order) % BUSINESS_STATUS_COLORS.length]
}
