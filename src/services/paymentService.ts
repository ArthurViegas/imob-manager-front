import api from './api'

export enum PaymentMethod {
  PIX = 1,
  DINHEIRO = 2,
}

export interface CommissionPayment {
  id: number
  commissionId: number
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

export const getByCommission = async (commissionId: number): Promise<CommissionPaymentDetails> => {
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
  id: number,
  payment: Omit<CommissionPayment, 'id' | 'commissionId'>
): Promise<CommissionPayment> => {
  const { data } = await api.put<CommissionPayment>(`/CommissionPayments/${id}`, {
    ...payment,
    id,
  })
  return data
}

export const deletePayment = async (id: number): Promise<void> => {
  await api.delete(`/CommissionPayments/${id}`)
}
