import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { AuthResponse, TenantInfo, User } from '../types/auth'
import * as authService from '../services/authService'
import { getTenantSlugFromHostname } from '../utils/tenant'

interface AuthContextProps {
  user: User | null
  token: string | null
  tenant: TenantInfo | null
  loading: boolean 
  authenticated: boolean
  login: (email: string, password: string, tenantSlugOverride?: string) => Promise<void>
  logout: () => void
  updateUser: (user: User) => void
  detectedTenantSlug: string | null
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [tenant, setTenant] = useState<TenantInfo | null>(null)
  const [detectedTenantSlug, setDetectedTenantSlug] = useState<string | null>(null)
  const [loading, setLoading] = useState(true) // inicia true para carregar do storage
  const [authenticated, setAuthenticated] = useState(false)
  const navigate = useNavigate()

  // Carrega do localStorage ao iniciar
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const storedToken = localStorage.getItem('token')
    const storedTenant = localStorage.getItem('tenant')
    const detectedSlug = getTenantSlugFromHostname(window.location.hostname)
    setDetectedTenantSlug(detectedSlug)
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser))
        setToken(storedToken)
        if (storedTenant) {
          setTenant(JSON.parse(storedTenant))
        }
        setAuthenticated(true)
      } catch (e) {
        console.error('Erro ao carregar dados do usuário:', e)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        localStorage.removeItem('tenant')
        setAuthenticated(false)
      }
    } else {
      setAuthenticated(false)
    }
    setLoading(false)
  }, [])

  const resolveTenantSlug = (override?: string): string => {
    return override ?? detectedTenantSlug ?? tenant?.organizationSlug ?? 'portal'
  }

  const applyAuthResponse = (response: AuthResponse) => {
    setUser(response.user)
    setToken(response.token)
    setTenant(response.tenant)
    setAuthenticated(true)
    localStorage.setItem('user', JSON.stringify(response.user))
    localStorage.setItem('token', response.token)
    localStorage.setItem('tenant', JSON.stringify(response.tenant))
  }

  const login = async (email: string, password: string, tenantSlugOverride?: string) => {
    setLoading(true)
    try {
      const payloadTenant = resolveTenantSlug(tenantSlugOverride)
      const res: AuthResponse = await authService.login({ tenantSlug: payloadTenant, email, password })
      applyAuthResponse(res)
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    console.log('Logging out')
    setUser(null)
    setToken(null)
    setTenant(null)
    setAuthenticated(false)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    localStorage.removeItem('tenant')
    navigate('/login')
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
    localStorage.setItem('user', JSON.stringify(updatedUser))
  }

  return (
    <AuthContext.Provider value={{ user, token, tenant, loading, authenticated, login, logout, updateUser, detectedTenantSlug }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}

export const useTenant = () => {
  const { tenant } = useAuth()
  return tenant
}