import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { AUTH_EXPIRED_EVENT, ApiError } from '../services/apiClient'
import {
  fetchCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  type LoginCredentials,
} from '../services/authService'
import type { AdminUser } from '../types/admin'

interface AuthContextValue {
  admin: AdminUser | null
  isAuthenticated: boolean
  isLoading: boolean
  apiUnavailable: boolean
  sessionExpired: boolean
  login: (credentials: LoginCredentials) => Promise<AdminUser>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  clearSessionNotice: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [apiUnavailable, setApiUnavailable] = useState(false)
  const [sessionExpired, setSessionExpired] = useState(false)

  const refreshSession = useCallback(async () => {
    setIsLoading(true)
    try {
      const user = await fetchCurrentAdmin()
      setAdmin(user)
      setApiUnavailable(false)
    } catch (err) {
      setAdmin(null)
      if (err instanceof ApiError && err.status === 401) {
        setApiUnavailable(false)
      } else {
        // Network error or backend offline (500/502/503/TypeError)
        setApiUnavailable(true)
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const verifyInitialSession = async () => {
      try {
        const user = await fetchCurrentAdmin()
        if (cancelled) return
        setAdmin(user)
        setApiUnavailable(false)
      } catch (err) {
        if (cancelled) return
        setAdmin(null)
        if (err instanceof ApiError && err.status === 401) {
          setApiUnavailable(false)
        } else {
          setApiUnavailable(true)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void verifyInitialSession()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handleExpired = () => {
      setAdmin(null)
      setSessionExpired(true)
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired)
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const user = await loginAdmin(credentials)
    setAdmin(user)
    setApiUnavailable(false)
    setSessionExpired(false)
    return user
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutAdmin()
    } finally {
      setAdmin(null)
      setSessionExpired(false)
    }
  }, [])

  const clearSessionNotice = useCallback(() => {
    setSessionExpired(false)
  }, [])

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated: Boolean(admin && admin.role === 'admin'),
      isLoading,
      apiUnavailable,
      sessionExpired,
      login,
      logout,
      refreshSession,
      clearSessionNotice,
    }),
    [
      admin,
      isLoading,
      apiUnavailable,
      sessionExpired,
      login,
      logout,
      refreshSession,
      clearSessionNotice,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
