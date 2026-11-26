import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fetchFromApi, postToApi } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchFromApi('/auth/me/')
      .then((response) => {
        if (active) setUser(response.authenticated ? response.user : null)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    login: async (email, password) => {
      const response = await postToApi('/auth/login/', { email, password })
      setUser(response.user)
      return response.user
    },
    register: async (details) => {
      const response = await postToApi('/auth/register/', details)
      setUser(response.user)
      return response.user
    },
    logout: async () => {
      await postToApi('/auth/logout/')
      setUser(null)
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used within AuthProvider.')
  return auth
}
