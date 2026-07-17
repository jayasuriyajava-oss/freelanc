'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { AuthService } from '@/services/auth'
import { useToast } from '@/components/ui/toast'
import type { User, AuthSession } from '@/types/auth'
import { DEMO_USER, isDemoMode } from '@/lib/demo-config'

interface AuthContextValue extends AuthSession {
  login: (token: string, user: User) => void
  logout: () => void
  updateUser: (data: Partial<User>) => void
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null)
  const [token, setToken] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error] = React.useState<string | null>(null)
  
  const router = useRouter()
  const { toast } = useToast()

  // Hydrate session on mount
  React.useEffect(() => {
    async function hydrate() {
      try {
        // In demo mode, use demo user immediately
        if (isDemoMode()) {
          setUser(DEMO_USER as User)
          setToken('demo-token')
          setIsLoading(false)
          return
        }

        const storedToken = document.cookie
          .split('; ')
          .find((row) => row.startsWith('auth-token='))
          ?.split('=')[1]

        if (storedToken) {
          const currentUser = await AuthService.getCurrentUser(storedToken)
          setUser(currentUser)
          setToken(storedToken)
        }
      } catch {
        // Token invalid or expired
        document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
      } finally {
        setIsLoading(false)
      }
    }
    hydrate()
  }, [])

  const login = React.useCallback(
    (newToken: string, newUser: User) => {
      // In demo mode, skip cookie setting and redirect
      if (isDemoMode()) {
        setUser(DEMO_USER as User)
        setToken('demo-token')
        window.location.href = '/dashboard'
        return
      }

      // In production, this cookie should be HttpOnly and set by the server.
      // For this mock client-side implementation, we set it here so middleware can read it.
      document.cookie = `auth-token=${newToken}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`
      setUser(newUser)
      setToken(newToken)
      window.location.href = '/dashboard'
    },
    [router]
  )

  const logout = React.useCallback(() => {
    // In demo mode, just redirect to home
    if (isDemoMode()) {
      setUser(null)
      setToken(null)
      window.location.href = '/'
      return
    }

    document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
    setUser(null)
    setToken(null)
    window.location.href = '/login'
    toast({ title: 'Logged out successfully' })
  }, [router, toast])

  const updateUser = React.useCallback((data: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : null))
  }, [])

  const value = React.useMemo(
    () => ({
      user,
      token,
      isAuthenticated: !!user,
      isLoading,
      error,
      login,
      logout,
      updateUser,
    }),
    [user, token, isLoading, error, login, logout, updateUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
