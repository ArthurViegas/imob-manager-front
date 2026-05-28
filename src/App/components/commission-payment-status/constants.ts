import { PaymentStatus } from '../../../services/commissionService'
import { ClockCircleOutlined, SyncOutlined, CheckCircleOutlined } from '@ant-design/icons'

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.Pending]: 'Pendente',
  [PaymentStatus.PartiallyPaid]: 'Parcialmente Pago',
  [PaymentStatus.FullyPaid]: 'Pago Integralmente',
}

export const PAYMENT_STATUS_ICONS: Record<PaymentStatus, typeof ClockCircleOutlined> = {
  [PaymentStatus.Pending]: ClockCircleOutlined,
  [PaymentStatus.PartiallyPaid]: SyncOutlined,
  [PaymentStatus.FullyPaid]: CheckCircleOutlined,
}

// Dark mode colors
export const DARK_MODE_COLORS: Record<PaymentStatus, { bg: string; border: string; text: string; icon: string; progress: string }> = {
  [PaymentStatus.Pending]: {
    bg: 'rgba(255, 122, 24, 0.15)',
    border: 'rgba(255, 122, 24, 0.3)',
    text: '#FFB366',
    icon: '#FF7A18',
    progress: '#FF7A18',
  },
  [PaymentStatus.PartiallyPaid]: {
    bg: 'rgba(59, 130, 246, 0.12)',
    border: 'rgba(59, 130, 246, 0.25)',
    text: '#93C5FD',
    icon: '#60A5FA',
    progress: '#60A5FA',
  },
  [PaymentStatus.FullyPaid]: {
    bg: 'rgba(34, 197, 94, 0.12)',
    border: 'rgba(34, 197, 94, 0.25)',
    text: '#86EFAC',
    icon: '#4ADE80',
    progress: '#4ADE80',
  },
}

// Light mode colors
export const LIGHT_MODE_COLORS: Record<PaymentStatus, { bg: string; border: string; text: string; icon: string; progress: string }> = {
  [PaymentStatus.Pending]: {
    bg: 'rgba(255, 122, 24, 0.1)',
    border: 'rgba(255, 122, 24, 0.2)',
    text: '#CC5500',
    icon: '#FF7A18',
    progress: '#FF7A18',
  },
  [PaymentStatus.PartiallyPaid]: {
    bg: 'rgba(59, 130, 246, 0.08)',
    border: 'rgba(59, 130, 246, 0.15)',
    text: '#2563EB',
    icon: '#3B82F6',
    progress: '#3B82F6',
  },
  [PaymentStatus.FullyPaid]: {
    bg: 'rgba(34, 197, 94, 0.08)',
    border: 'rgba(34, 197, 94, 0.15)',
    text: '#16A34A',
    icon: '#22C55E',
    progress: '#22C55E',
  },
}

export const getColors = (status: PaymentStatus, isDark: boolean) => {
  return isDark ? DARK_MODE_COLORS[status] : LIGHT_MODE_COLORS[status]
}
