import { useState, useEffect } from 'react'
import { fetchStates, type IBGEState } from '../services/ibgeService'

let _statesCache: IBGEState[] | null = null

interface UseStatesReturn {
  states: IBGEState[]
  statesLoading: boolean
}

export const useStates = (): UseStatesReturn => {
  const [states, setStates] = useState<IBGEState[]>(_statesCache ?? [])
  const [statesLoading, setStatesLoading] = useState(!_statesCache)

  useEffect(() => {
    if (_statesCache) {
      setStates(_statesCache)
      setStatesLoading(false)
      return
    }
    let cancelled = false
    setStatesLoading(true)
    fetchStates()
      .then((data) => {
        if (!cancelled) {
          _statesCache = data
          setStates(data)
        }
      })
      .catch(() => {
        if (!cancelled) setStates([])
      })
      .finally(() => {
        if (!cancelled) setStatesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { states, statesLoading }
}
