import { tr } from '@/utils/tr'
import { defineStore } from 'pinia'
import * as authService from '@/services/auth'
import { setToken, setUser, removeToken, removeUser, getUser, getToken, setRemember } from '@/utils/auth'
import { apiMessage, fieldErrors } from '@/utils/errors'
import { useSummaryStore } from '@/stores/summary'
import { useStudentStore } from '@/stores/student'

// The API sends `avatar_url`; the layouts read `user.avatar`.
const normalize = user => user ? { ...user, avatar: user.avatar_url || null } : null

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: normalize(getUser()),
    token: getToken(),
    isLoading: false,
    error: null,
    fieldErrors: {},
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    isStudent: (state) => state.user?.role === 'student',
  },
  actions: {
    setSession(token, user) {
      if (token) {
        this.token = token
        setToken(token)
      }
      this.user = normalize(user)
      setUser(this.user)
    },
    async refreshUser() {
      if (!this.token) return
      try {
        const response = await authService.getMe()
        this.setSession(null, response.data.user)
      } catch (error) {
        if (error.response?.status === 401) this.clear()
      }
    },
    // `remember` keeps the session after the browser closes; otherwise it ends with the browser.
    async login(credentials, remember = false) {
      this.isLoading = true
      this.error = null
      this.fieldErrors = {}
      try {
        const { data } = await authService.login(credentials)
        setRemember(remember)
        useSummaryStore().reset()
        useStudentStore().$reset()
        this.setSession(data.token, data.user)
        return true
      } catch (err) {
        this.fieldErrors = fieldErrors(err)
        this.error = apiMessage(err, tr('Login failed', 'ចូលមិនបាន'))
        return false
      } finally {
        this.isLoading = false
      }
    },
    // The API signs the new user in straight away (returns a token).
    async register(payload) {
      this.isLoading = true
      this.error = null
      this.fieldErrors = {}
      try {
        const { data } = await authService.register(payload)
        // The school may require an administrator to approve new accounts first.
        if (data.status === 'pending_approval' || !data.token) {
          return { pending: true, message: data.message }
        }
        setRemember(true)
        this.setSession(data.token, data.user)
        return { pending: false }
      } catch (err) {
        this.fieldErrors = fieldErrors(err)
        this.error = apiMessage(err, tr('Registration failed', 'ចុះឈ្មោះមិនបាន'))
        return false
      } finally {
        this.isLoading = false
      }
    },
    async logout() {
      try {
        await authService.logout()
      } catch (err) {
        console.error('Logout error', err)
      } finally {
        this.clear()
      }
    },
    clear() {
      // Don't show the previous user's data to the next person who signs in.
      useSummaryStore().reset()
      useStudentStore().$reset()
      this.user = null
      this.token = null
      removeToken()
      removeUser()
    },
  },
})
