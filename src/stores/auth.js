import { defineStore } from 'pinia'
import axios from '@/lib/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token'),
    loading: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'admin',
    isManager: (state) => state.user?.role === 'manager',
    isUser: (state) => state.user?.role === 'user',
  },

  actions: {
    async login(credentials) {
      const { data } = await axios.post('/login', credentials)
      this.token = data.token
      this.user = data.user

      localStorage.setItem('token', this.token)
    },
    async register(credentials) {
      const { data } = await axios.post('/register', credentials)

      this.token = data.token
      this.user = data.user

      localStorage.setItem('token', this.token)
    },

    async fetchUser() {
      if (!this.token) return

      try {
        this.loading = true
        const { data } = await axios.get('/me')
        this.user = data
      } catch (e) {
        // token invalid or expired
        this.logout()
      } finally {
        this.loading = false
      }
    },

    async logout() {
      try {
        await axios.post('/logout')
      } catch {
        // token invalid or expired
      }
      this.token = null
      this.user = null
      localStorage.removeItem('token')
    },
  },
})