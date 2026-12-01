import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { api, setAccessToken, setRefreshHandler } from '../../lib/api'
import type { AuthUser, LoginResponse, SignupRequest } from './auth.types'

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  signIn: (username: string, password: string) => Promise<void>
  signUp: (payload: SignupRequest) => Promise<void>
  signOut: () => void
}
const AuthContext = createContext<AuthContextValue | null>(null)
const REFRESH_KEY = 'careloop.refresh-token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const refreshPromiseRef = useRef<Promise<string | null> | null>(null)

  
  const refresh = useCallback(async (): Promise<string | null> => {
    // STEP 1: Check whether a refresh operation is already running.
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current
    }

    // STEP 2: Read the current refresh token.
    const refreshToken = sessionStorage.getItem(REFRESH_KEY)

    if (!refreshToken) return null

    // STEP 3: Start one refresh operation.
    const refreshOperation = (async (): Promise<string | null> => {
      try {
        const result = await api.post<LoginResponse>('/auth/refresh', {
          refreshToken,
        })

        // STEP 4: Save the newly issued tokens.
        setAccessToken(result.jwt)
        sessionStorage.setItem(REFRESH_KEY, result.refreshToken)

        return result.jwt

      } catch {
        // STEP 5: Clear the session if refresh genuinely fails.
        setAccessToken(null)
        sessionStorage.removeItem(REFRESH_KEY)
        setUser(null)

        return null
      }
    })()

    // STEP 6: Store the running operation for other callers.
    refreshPromiseRef.current = refreshOperation

    try {
      return await refreshOperation
    } finally {

      // STEP 7: Clear the shared promise after completion.
      if (refreshPromiseRef.current === refreshOperation) {
        refreshPromiseRef.current = null
      }
    }

  }, [])


  const loadCurrentUser = useCallback(async () => {
    const current = await api.get<AuthUser>('/auth/me')
    setUser(current)
  }, [])

  useEffect(() => {
    setRefreshHandler(refresh)
    let active = true
    ;(async () => {
      try {
        const token = await refresh()
        if (token && active) await loadCurrentUser()
      } catch {
        setAccessToken(null)
        sessionStorage.removeItem(REFRESH_KEY)
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false; setRefreshHandler(null) }
  }, [loadCurrentUser, refresh])

  const signIn = useCallback(async (username: string, password: string) => {
    const result = await api.post<LoginResponse>('/auth/login', { username, password })
    setAccessToken(result.jwt)
    sessionStorage.setItem(REFRESH_KEY, result.refreshToken)
    try { await loadCurrentUser() } catch (error) {
      setAccessToken(null)
      sessionStorage.removeItem(REFRESH_KEY)
      throw error
    }
  }, [loadCurrentUser])

  const signUp = useCallback(async (payload: SignupRequest) => {
    await api.post<{ id: number; username: string }>('/auth/signup', payload)
  }, [])

  const signOut = useCallback(() => {
    const refreshToken = sessionStorage.getItem(REFRESH_KEY)
    if (refreshToken) void api.post<void>('/auth/logout', { refreshToken }).catch(() => undefined)
    setAccessToken(null)
    sessionStorage.removeItem(REFRESH_KEY)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut }), [user, loading, signIn, signUp, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
