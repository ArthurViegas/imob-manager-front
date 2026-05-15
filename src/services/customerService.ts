import api from './api'

export interface Customer {
  id: string
  name: string
  cpf: string
  email: string
  phoneNumber: string
  status: boolean
}

export const getCustomers = async (): Promise<Customer[]> => {
  const { data } = await api.get<Customer[]>('/customers')
  return data
}

export const createCustomer = async (customer: Omit<Customer, 'id'>) => {
  const { data } = await api.post('/customers', customer)
  return data
}

export const updateCustomer = async (id: string, customer: Omit<Customer, 'id'>) => {
  const { data } = await api.put(`/customers/${id}`, customer)
  return data
}

export const deleteCustomer = async (id: string): Promise<void> => {
  await api.delete(`/customers/${id}`)
}
