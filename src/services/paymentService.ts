import api from './api'

export enum PaymentMethod {
  PIX = 1,
  DINHEIRO = 2,
}

export interface CommissionPayment {
  id: string
  commissionId: string
  amount: number
  bonusAmount: number
  paymentDate: string
  paymentMethod: PaymentMethod
  status: boolean
  notes?: string
}

export interface CommissionPaymentDetails {
  commissionPayments: CommissionPayment[]
  amount: number
  remainingAmount: number
}

export const getByCommission = async (commissionId: string): Promise<CommissionPaymentDetails> => {
  const { data } = await api.get<CommissionPaymentDetails>(`/CommissionPayments`, {
    params: { commissionId },
  })
  return data
}

export const createPayment = async (
  payment: Omit<CommissionPayment, 'id'>
): Promise<CommissionPayment> => {
  const { data } = await api.post<CommissionPayment>('/CommissionPayments', payment)
  return data
}

export const updatePayment = async (
  id: string,
  payment: Omit<CommissionPayment, 'id' | 'commissionId'>
): Promise<CommissionPayment> => {
  const { data } = await api.put<CommissionPayment>(`/CommissionPayments/${id}`, {
    ...payment,
    id,
  })
  return data
}

export const deletePayment = async (id: string): Promise<void> => {
  await api.delete(`/CommissionPayments/${id}`)
}
