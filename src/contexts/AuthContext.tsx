import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { AuthResponse, User } from '../types/auth'
import * as authService from '../services/authService'

interface AuthContextProps {
  user: User | null
  token: string | null
  loading: boolean 
  authenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true) // inicia true para carregar do storage
  const [authenticated, setAuthenticated] = useState(false)
  const navigate = useNavigate()

  // Carrega do localStorage ao iniciar
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const storedToken = localStorage.getItem('token')
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser))
        setToken(storedToken)
        setAuthenticated(true)
      } catch (e) {
        console.error('Erro ao carregar dados do usuário:', e)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        setAuthenticated(false)
      }
    } else {
      setAuthenticated(false)
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const res: AuthResponse = await authService.login(email, password)
      setUser(res.user)
      setToken(res.token)
      setAuthenticated(true)
      localStorage.setItem('user', JSON.stringify(res.user))
      localStorage.setItem('token', res.token)
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    console.log('Logging out')
    setUser(null)
    setToken(null)
    setAuthenticated(false)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, authenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}