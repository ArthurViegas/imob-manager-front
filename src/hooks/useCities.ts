import { useState, useEffect } from 'react'
import { fetchCitiesByUF, type IBGECity } from '../services/ibgeService'

const _citiesCache: Map<string, IBGECity[]> = new Map()

interface UseCitiesReturn {
  cities: IBGECity[]
  citiesLoading: boolean
}

export const useCities = (uf: string | undefined): UseCitiesReturn => {
  const [cities, setCities] = useState<IBGECity[]>(uf ? (_citiesCache.get(uf) ?? []) : [])
  const [citiesLoading, setCitiesLoading] = useState(false)

  useEffect(() => {
    if (!uf) {
      setCities([])
      return
    }
    const cached = _citiesCache.get(uf)
    if (cached) {
      setCities(cached)
      setCitiesLoading(false)
      return
    }
    let cancelled = false
    setCitiesLoading(true)
    fetchCitiesByUF(uf)
      .then((data) => {
        if (!cancelled) {
          _citiesCache.set(uf, data)
          setCities(data)
        }
      })
      .catch(() => {
        if (!cancelled) setCities([])
      })
      .finally(() => {
        if (!cancelled) setCitiesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [uf])

  return { cities, citiesLoading }
}
