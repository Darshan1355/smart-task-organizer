'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/services/api'
import type { User } from '@/lib/mock-data'

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  login: (username: string, password: string) => Promise<User>
  register: (name: string, username: string, password: string, email?: string) => Promise<User>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    async function loadSession() {
      const storedToken = localStorage.getItem('auth_token')
      if (!storedToken) {
        setLoading(false)
        return
      }

      setToken(storedToken)
      try {
        const res = await api.auth.getMe()
        if (res.data?.user) {
          setUser(res.data.user)
        } else {
          localStorage.removeItem('auth_token')
          setToken(null)
        }
      } catch (err) {
        console.error('Session load error:', err)
        localStorage.removeItem('auth_token')
        setToken(null)
      } finally {
        setLoading(false)
      }
    }

    loadSession()
  }, [])

  async function login(username: string, password: string): Promise<User> {
    const res = await api.auth.login({ username, password })
    const authToken = res.data.token
    const authUser = res.data.user

    localStorage.setItem('auth_token', authToken)
    setToken(authToken)
    setUser(authUser)
    return authUser
  }

  async function register(
    name: string,
    username: string,
    password: string,
    email?: string
  ): Promise<User> {
    const res = await api.auth.register({ name, username, password, email })
    const authToken = res.data.token
    const authUser = res.data.user

    localStorage.setItem('auth_token', authToken)
    setToken(authToken)
    setUser(authUser)
    return authUser
  }

  async function logout(): Promise<void> {
    try {
      await api.auth.logout()
    } catch {
      // Ignore API logout errors
    } finally {
      localStorage.removeItem('auth_token')
      setToken(null)
      setUser(null)
      router.push('/login')
    }
  }

  async function refreshUser(): Promise<void> {
    if (!token) return
    try {
      const res = await api.auth.getMe()
      if (res.data?.user) {
        setUser(res.data.user)
      }
    } catch (err) {
      console.error('Refresh user error:', err)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
