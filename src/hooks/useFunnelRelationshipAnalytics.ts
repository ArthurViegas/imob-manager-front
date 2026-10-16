import { useCallback, useEffect, useState } from 'react'
import {
  getFunnelRelationshipAnalytics,
  type FunnelRelationshipAnalytics,
  type ManagementDashboardFilters,
} from '../services/dashboardService'

export const useFunnelRelationshipAnalytics = (filters: ManagementDashboardFilters = {}) => {
  const [data, setData] = useState<FunnelRelationshipAnalytics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const filtersKey = JSON.stringify(filters)

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getFunnelRelationshipAnalytics(filters)
      setData(result)
    } catch {
      setError('Não foi possível carregar as relações do funil.')
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  return { data, loading, error, refresh: fetchAnalytics }
}
