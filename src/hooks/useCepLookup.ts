import { useState } from 'react'
import { fetchAddressByCep, type ViaCepResponse } from '../services/viacepService'
import { normalizeCep } from '../App/common/helpers'

interface UseCepLookupReturn {
  lookupCep: (cep: string) => Promise<ViaCepResponse | null>
  cepLoading: boolean
  cepError: string | null
}

export const useCepLookup = (): UseCepLookupReturn => {
  const [cepLoading, setCepLoading] = useState(false)
  const [cepError, setCepError] = useState<string | null>(null)

  const lookupCep = async (cep: string): Promise<ViaCepResponse | null> => {
    const digits = normalizeCep(cep)
    if (digits.length !== 8) {
      setCepError('CEP inválido')
      return null
    }
    setCepError(null)
    setCepLoading(true)
    try {
      const result = await fetchAddressByCep(digits)
      if (!result) {
        setCepError('CEP não encontrado')
        return null
      }
      return result
    } catch {
      setCepError('Erro ao buscar CEP')
      return null
    } finally {
      setCepLoading(false)
    }
  }

  return { lookupCep, cepLoading, cepError }
}
