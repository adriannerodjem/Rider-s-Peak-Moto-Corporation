import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { verifyToken, tokenExpiry } from '../lib/authLocal'

const AuthContext = createContext(null)

const TOKEN_KEY = 'riders-peak.auth.token'
const USER_KEY = 'riders-peak.auth.user'

function loadStored() {
  if (typeof window === 'undefined') return { token: null, user: null }
  try {
    const token = window.localStorage.getItem(TOKEN_KEY) || null
    const user = JSON.parse(window.localStorage.getItem(USER_KEY) || 'null')

    // Local sessions expire on their own — drop anything stale on load.
    if (token && token.startsWith('local.')) {
      const reason = verifyToken(token)
      if (reason) {
        window.localStorage.removeItem(TOKEN_KEY)
        window.localStorage.removeItem(USER_KEY)
        return { token: null, user: null, expired: true }
      }
    }

    return { token, user }
  } catch {
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const stored = loadStored()
  const [token, setTokenState] = useState(stored.token)
  const [user, setUserState] = useState(stored.user)
  const [loading, setLoading] = useState(true)
  const [sessionExpiresAt, setSessionExpiresAt] = useState(() =>
    stored.token && stored.token.startsWith('local.')
      ? tokenExpiry(stored.token)
      : null,
  )

  // Enforce session expiry: sign out the moment a local session runs out.
  useEffect(() => {
    if (!token || !token.startsWith('local.')) return undefined
    const check = () => {
      if (verifyToken(token)) {
        setTokenState(null)
        setUserState(null)
        setSessionExpiresAt(null)
        try {
          window.localStorage.removeItem(TOKEN_KEY)
          window.localStorage.removeItem(USER_KEY)
        } catch {
          // Ignore storage failures.
        }
      }
    }
    const interval = window.setInterval(check, 30_000)
    check()
    return () => window.clearInterval(interval)
  }, [token])

  useEffect(() => {
    if (token) {
      import('../lib/api').then(({ setAccessToken }) => setAccessToken(token))
    }
    setLoading(false)
  }, [token])

  const login = useCallback((nextToken, nextUser) => {
    setTokenState(nextToken)
    setUserState(nextUser)
    setSessionExpiresAt(
      nextToken && nextToken.startsWith('local.')
        ? tokenExpiry(nextToken)
        : null,
    )
    try {
      window.localStorage.setItem(TOKEN_KEY, nextToken)
      window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    } catch {
      // Storage unavailable — session is in-memory only.
    }
    import('../lib/api').then(({ setAccessToken }) => setAccessToken(nextToken))
  }, [])

  const logout = useCallback(() => {
    setTokenState(null)
    setUserState(null)
    setSessionExpiresAt(null)
    try {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
    } catch {
      // Ignore storage failures.
    }
    import('../lib/api').then(({ clearAccessToken }) => clearAccessToken())
  }, [])

  const isAuthenticated = Boolean(token)
  const role = user?.role || null

  const value = useMemo(
    () => ({
      token,
      user,
      role,
      isAuthenticated,
      loading,
      sessionExpiresAt,
      login,
      logout,
    }),
    [token, user, role, loading, sessionExpiresAt, login, logout],
  )

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
