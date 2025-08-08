import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext, type AuthContextValue, type AuthUser } from './authContext'
import { apiService } from '../services/api'

const LOCAL_STORAGE_KEY = 'auth_user'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
      const token = localStorage.getItem('auth_token')
      
      if (raw && token) {
        const parsed = JSON.parse(raw) as AuthUser
        if (parsed?.email) {
          setUser(parsed)
          apiService.setToken(token)
        }
      }
    } catch {
      console.log('Error parsing localStorage')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await apiService.login(email, password)
      
      if (response.success && response.user) {
        const nextUser: AuthUser = { email: response.user.email }
        setUser(nextUser)
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextUser))
        } catch {
          // non-fatal if storage fails
        }
      } else {
        throw new Error(response.error || 'Login failed')
      }
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    apiService.logout()
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
  }), [user, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
