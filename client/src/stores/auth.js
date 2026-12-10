import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import authService from '@/services/authService'
import socketService from '@/services/socketService'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(null)
  const isLoading = ref(false)
  const isInitialized = ref(false)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  const setAuth = (userData, tokenValue) => {
    user.value = userData
    token.value = tokenValue
    localStorage.setItem('skytracker_token', tokenValue)
    socketService.connect()
    if (userData?.id) {
      socketService.joinUserRoom(userData.id)
    }
    if (userData?.role === 'admin') {
      socketService.joinAdminRoom()
    }
  }

  const login = async (email, password) => {
    isLoading.value = true
    try {
      const { data } = await authService.login({ email, password })
      setAuth(data.data.user, data.data.token)
      return data.data
    } finally {
      isLoading.value = false
    }
  }

  const register = async (name, email, password) => {
    isLoading.value = true
    try {
      const { data } = await authService.register({ name, email, password })
      setAuth(data.data.user, data.data.token)
      return data.data
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('skytracker_token')
    socketService.disconnect()
  }

  const fetchUser = async () => {
    try {
      const { data } = await authService.getMe()
      user.value = data.data
    } catch {
      logout()
    }
  }

  const verifyEmail = async (tokenValue) => {
    isLoading.value = true
    try {
      const { data } = await authService.verifyEmail(tokenValue)
      setAuth(data.data.user, data.data.token)
      return data.data
    } finally {
      isLoading.value = false
    }
  }

  const resendVerification = async (email) => {
    const { data } = await authService.resendVerification(email)
    return data.data
  }

  const updateProfile = async (payload) => {
    isLoading.value = true
    try {
      const { data } = await authService.updateMe(payload)
      user.value = data.data.user
      return data.data
    } finally {
      isLoading.value = false
    }
  }

  const initAuth = async () => {
    const storedToken = localStorage.getItem('skytracker_token')
    if (storedToken) {
      token.value = storedToken
      await fetchUser()
      if (user.value) {
        socketService.connect()
        socketService.joinUserRoom(user.value.id)
        if (user.value.role === 'admin') {
          socketService.joinAdminRoom()
        }
      }
    }
    isInitialized.value = true
  }

  return {
    user,
    token,
    isLoading,
    isInitialized,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    fetchUser,
    verifyEmail,
    resendVerification,
    updateProfile,
    initAuth,
  }
})
