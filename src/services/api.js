import axios from 'axios'
import { getToken, removeToken, removeUser } from '@/utils/auth'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'
import { useLangStore } from '@/stores/lang'

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api'
const trimmedApiBaseUrl = configuredApiBaseUrl.replace(/\/+$/, '')
const apiBaseUrl = /\/api$/i.test(trimmedApiBaseUrl) ? trimmedApiBaseUrl : `${trimmedApiBaseUrl}/api`

const api = axios.create({
  baseURL: apiBaseUrl,
  // Render Free services can take about a minute to wake after idle.
  timeout: 120000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    // The API answers in the language picked on the site.
    config.headers['Accept-Language'] = useLangStore().currentLang
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Auto logout if 401 response returned from api
      removeToken()
      removeUser()
      useAuthStore().clear()
      if (router.currentRoute.value.meta.requiresAuth) router.replace({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
    }
    return Promise.reject(error)
  }
)

export default api
