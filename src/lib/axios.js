import axios from 'axios'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let isLoggingOut = false

api.interceptors.response.use(
  response => response,

  async (error) => {
    const status = error.response.status

    // Not authenticated
    if (status === 401 && !isLoggingOut) {
      isLoggingOut = true

      const auth = useAuthStore()
      await auth.logout()

      router.replace('/login')
      isLoggingOut = false
    }

    //Forbidden
    if (status === 403) {
      router.replace('/')
    }
    
    return Promise.reject(error)
  }
)

export default api