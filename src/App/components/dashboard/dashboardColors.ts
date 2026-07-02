// Generic, theme-aware color palette for dashboard visualizations.
// Intentionally decoupled from any specific enum (LeadStatus, SaleStatus, etc.)
// so pipelines/funnels of any entity can be rendered without hardcoding statuses.

const DARK_PALETTE = ['#FF7A18', '#60A5FA', '#4ADE80', '#C084FC', '#F87171', '#FBBF24', '#38BDF8', '#A3E635']
const LIGHT_PALETTE = ['#FF7A18', '#3B82F6', '#22C55E', '#A855F7', '#EF4444', '#D97706', '#0284C7', '#65A30D']

export const getSeriesColor = (index: number, isDark: boolean): string => {
  const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE
  return palette[index % palette.length]
}

export type AlertPriority = 'low' | 'medium' | 'high'

interface AlertPriorityColors {
  bg: string
  border: string
  text: string
  icon: string
}

const DARK_ALERT_COLORS: Record<AlertPriority, AlertPriorityColors> = {
  low: {
    bg: 'rgba(96, 165, 250, 0.12)',
    border: 'rgba(96, 165, 250, 0.25)',
    text: '#93C5FD',
    icon: '#60A5FA',
  },
  medium: {
    bg: 'rgba(255, 122, 24, 0.14)',
    border: 'rgba(255, 122, 24, 0.28)',
    text: '#FFB366',
    icon: '#FF7A18',
  },
  high: {
    bg: 'rgba(248, 113, 113, 0.14)',
    border: 'rgba(248, 113, 113, 0.28)',
    text: '#FCA5A5',
    icon: '#F87171',
  },
}

const LIGHT_ALERT_COLORS: Record<AlertPriority, AlertPriorityColors> = {
  low: {
    bg: 'rgba(59, 130, 246, 0.08)',
    border: 'rgba(59, 130, 246, 0.18)',
    text: '#2563EB',
    icon: '#3B82F6',
  },
  medium: {
    bg: 'rgba(255, 122, 24, 0.10)',
    border: 'rgba(255, 122, 24, 0.20)',
    text: '#CC5500',
    icon: '#FF7A18',
  },
  high: {
    bg: 'rgba(239, 68, 68, 0.10)',
    border: 'rgba(239, 68, 68, 0.20)',
    text: '#DC2626',
    icon: '#EF4444',
  },
}

export const getAlertPriorityColors = (priority: AlertPriority, isDark: boolean): AlertPriorityColors => {
  return isDark ? DARK_ALERT_COLORS[priority] : LIGHT_ALERT_COLORS[priority]
}
