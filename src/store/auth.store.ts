import { create } from 'zustand'
import { api } from '../api'

interface User {
  name: string
  email: string
}

interface AuthState {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  // Read the saved user, so it is still there after a page reload
  user: JSON.parse(localStorage.getItem('user') ?? 'null'),

  login: async (email, password) => {
    const { token, user } = await api<{ token: string; user: User }>('/auth/login', 'POST', { email, password })
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    set({ user })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({ user: null })
  },
}))
