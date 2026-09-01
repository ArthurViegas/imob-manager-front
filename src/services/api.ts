import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7121/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Interceptor para adicionar o token em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    const tenantRaw = localStorage.getItem('tenant')
    if (tenantRaw) {
      try {
        const tenant = JSON.parse(tenantRaw)
        if (tenant?.organizationSlug) {
          config.headers['X-Tenant-Slug'] = tenant.organizationSlug
        }
      } catch (error) {
        console.warn('Falha ao ler tenant do storage, limpando cache', error)
        localStorage.removeItem('tenant')
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para tratar erros de autenticação
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido ou expirado
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('tenant')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api