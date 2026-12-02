export function roundCurrency(value: number, fractionDigits = 2): number {
  if (!Number.isFinite(value)) return 0
  const factor = 10 ** fractionDigits
  const roundedAbs = Math.round((Math.abs(value) + Number.EPSILON) * factor) / factor
  return value < 0 ? -roundedAbs : roundedAbs
}

export function parseCurrencyToNumber(value?: string | number | null): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  const cleaned = value.replace(/[^\d,.-]/g, '')
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned
  const parsed = parseFloat(normalized)
  return Number.isFinite(parsed) ? parsed : undefined
}

export function formatBRL(value: number, fractionDigits = 2): string {
  const safeValue = roundCurrency(value, fractionDigits)
  return safeValue.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
}

export function formatPercent(value: number, fractionDigits = 0): string {
  return `${value.toLocaleString('pt-BR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}%`
}

export const digitsOnly = (value?: string | null): string => value?.replace(/\D/g, '') ?? ''

export const formatCnpjInput = (value?: string | null): string => {
  const digits = digitsOnly(value).slice(0, 14)
  if (!digits) {
    return ''
  }

  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, '$1.$2.$3/$4-$5')
}

export const sanitizeCnpj = (value?: string | null): string | undefined => {
  const digits = digitsOnly(value)
  return digits.length ? digits : undefined
}

export function formatCnpj(value?: string): string {
  if (!value) return '-'
  const digits = digitsOnly(value).padStart(14, '0').slice(-14)
  return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
}

export const normalizeCep = (value?: string | null): string => digitsOnly(value).slice(0, 8)

export const formatCepInput = (value?: string | null): string => {
  const d = normalizeCep(value)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

export function toTitleCase(value?: string | null): string {
  if (!value) return '-'
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const PERSON_NAME_PARTICLES = new Set(['da', 'de', 'do', 'das', 'dos', 'e'])

// Normalizes a person's name for display: trims, collapses whitespace and
// applies title case — including ALL-CAPS names coming from integrations —
// while preserving intentional mixed-case (McDonald, D'Ávila) and keeping
// Portuguese particles (da, de, do, das, dos, e) lowercase mid-name.
export function formatPersonName(value?: string | null): string {
  if (!value?.trim()) return '-'
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word, index) => {
      const lower = word.toLowerCase()
      if (index > 0 && PERSON_NAME_PARTICLES.has(lower)) return lower
      const hasLower = /[a-zà-ÿ]/.test(word)
      const hasUpper = /[A-ZÀ-Ý]/.test(word)
      if (hasLower && hasUpper) return word
      return lower.replace(/(^|[^a-zà-ÿ])([a-zà-ÿ])/g, (_match, prefix, letter) => prefix + letter.toUpperCase())
    })
    .join(' ')
}

export function formatPhoneNumber(value?: string | null): string {
  if (!value) return '-'
  const digits = digitsOnly(value).replace(/^55/, '')
  if (digits.length === 11) {
    return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1)$2-$3')
  } else if (digits.length === 10) {
    return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1)$2-$3')
  }
  return value
}
