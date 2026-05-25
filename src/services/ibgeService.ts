import axios from 'axios'

export interface IBGEState {
  id: number
  sigla: string
  nome: string
  regiao: { id: number; sigla: string; nome: string }
}

export interface IBGECity {
  id: number
  nome: string
}

const ibgeClient = axios.create({
  baseURL: 'https://servicodados.ibge.gov.br/api/v1/localidades',
})

export const fetchStates = async (): Promise<IBGEState[]> => {
  const { data } = await ibgeClient.get<IBGEState[]>('/estados?orderBy=nome')
  return data
}

export const fetchCitiesByUF = async (uf: string): Promise<IBGECity[]> => {
  const { data } = await ibgeClient.get<IBGECity[]>(`/estados/${uf}/municipios?orderBy=nome`)
  return data
}
