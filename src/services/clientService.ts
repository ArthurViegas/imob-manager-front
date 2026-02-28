import axios from 'axios'

export interface Client {
  id: string
  name: string
  cpf: string
  email: string
  phoneNumber: string
  status: boolean
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7121/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export const getClients = async (): Promise<Client[]> => {
  const { data } = await api.get<Client[]>('/clients')
  return data
}

export const createClient = async (client: Omit<Client, 'id'>) => {
  const { data } = await api.post('/clients', client)
  return data
}

export const updateClient = async (id: string, client: Omit<Client, 'id'>) => {
  const { data } = await api.put(`/clients/${id}`, client)
  return data
}
