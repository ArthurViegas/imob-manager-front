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

export const getBusinessStatusTagColor = (order?: number): StatusTagColor => {
  const colors: StatusTagColor[] = ['blue', 'cyan', 'purple', 'magenta', 'processing', 'success']
  return colors[Math.max(0, (order ?? 1) - 1) % colors.length]
}
