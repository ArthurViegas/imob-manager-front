import { useCallback, useEffect, useState } from 'react'
import {
  getManagementDashboard,
  type ManagementDashboard,
  type ManagementDashboardFilters,
} from '../services/dashboardService'

export const useManagementDashboard = (filters: ManagementDashboardFilters = {}) => {
  const [data, setData] = useState<ManagementDashboard | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const filtersKey = JSON.stringify(filters)

  const fetchDashboard = useCallback(async (forceRefresh = false) => {
    setLoading(true)
    setError(null)
    try {
      const result = await getManagementDashboard(filters, forceRefresh)
      setData(result)
    } catch {
      setError('Não foi possível carregar os dados do dashboard.')
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  const refresh = useCallback(() => fetchDashboard(true), [fetchDashboard])

  return { data, loading, error, refresh }
}
