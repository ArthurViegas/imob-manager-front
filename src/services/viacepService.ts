import axios from 'axios'

export interface ViaCepResponse {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  ibge: string
  gia: string
  ddd: string
  siafi: string
  erro?: boolean
}

const viacepClient = axios.create({
  baseURL: 'https://viacep.com.br/ws',
})

export const fetchAddressByCep = async (cep: string): Promise<ViaCepResponse | null> => {
  const digits = cep.replace(/\D/g, '')
  if (digits.length !== 8) return null
  try {
    const { data } = await viacepClient.get<ViaCepResponse>(`/${digits}/json/`)
    if (data.erro) return null
    return data
  } catch {
    return null
  }
}
