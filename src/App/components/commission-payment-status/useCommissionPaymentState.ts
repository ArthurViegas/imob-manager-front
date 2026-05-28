import { useMemo } from 'react'
import { PaymentStatus } from '../../../services/commissionService'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { PAYMENT_STATUS_LABELS, PAYMENT_STATUS_ICONS, getColors } from './constants'

interface UseCommissionPaymentStateReturn {
  status: PaymentStatus
  percentage: number
  label: string
  iconComponent: any
  shouldSpin: boolean
  colors: {
    bg: string
    border: string
    text: string
    icon: string
    progress: string
  }
}

export const useCommissionPaymentState = (
  paymentStatus: PaymentStatus,
  totalAmount: number,
  paidAmount: number
): UseCommissionPaymentStateReturn => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'

  const percentage = useMemo(() => {
    if (totalAmount === 0) return 0
    return Math.round((paidAmount / totalAmount) * 100)
  }, [totalAmount, paidAmount])

  const colors = useMemo(() => {
    return getColors(paymentStatus, isDark)
  }, [paymentStatus, isDark])

  const iconComponent = PAYMENT_STATUS_ICONS[paymentStatus]
  const shouldSpin = paymentStatus === PaymentStatus.PartiallyPaid

  return {
    status: paymentStatus,
    percentage,
    label: PAYMENT_STATUS_LABELS[paymentStatus],
    iconComponent,
    shouldSpin,
    colors,
  }
}
