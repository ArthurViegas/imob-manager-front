import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { AuthResponse, TenantInfo, User } from '../types/auth'
import * as authService from '../services/authService'
import { readStorage, removeStorage, writeStorage } from '../utils/storage'

interface AuthContextProps {
  user: User | null
  token: string | null
  tenant: TenantInfo | null
  loading: boolean 
  authenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  updateUser: (user: User) => void
  switchOrganization: (organizationId: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [tenant, setTenant] = useState<TenantInfo | null>(null)
  const [loading, setLoading] = useState(true) // inicia true para carregar do storage
  const [authenticated, setAuthenticated] = useState(false)
  const navigate = useNavigate()

  // Carrega do localStorage ao iniciar
  useEffect(() => {
    const storedUser = readStorage('user')
    const storedToken = readStorage('token')
    const storedTenant = readStorage('tenant')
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
        removeStorage('user')
        removeStorage('token')
        removeStorage('tenant')
        setAuthenticated(false)
      }
    } else {
      setAuthenticated(false)
    }
    setLoading(false)
  }, [])

  const applyAuthResponse = (response: AuthResponse) => {
    setUser(response.user)
    setToken(response.token)
    setTenant(response.tenant)
    setAuthenticated(true)
    writeStorage('user', JSON.stringify(response.user))
    writeStorage('token', response.token)
    writeStorage('tenant', JSON.stringify(response.tenant))
  }

  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const res: AuthResponse = await authService.login({ email, password })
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
    removeStorage('user')
    removeStorage('token')
    removeStorage('tenant')
    navigate('/login')
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
    writeStorage('user', JSON.stringify(updatedUser))
  }

  const switchOrganization = async (organizationId: string) => {
    const res: AuthResponse = await authService.switchOrganization(organizationId)
    applyAuthResponse(res)
  }

  return (
    <AuthContext.Provider value={{ user, token, tenant, loading, authenticated, login, logout, updateUser, switchOrganization }}>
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