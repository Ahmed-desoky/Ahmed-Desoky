import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Role } from '@/types'
import { mockUsers } from '@/lib/mock-data'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => boolean
  loginAsRole: (role: Role) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (email: string, password: string): boolean => {
        if (password !== 'password') return false
        const found = mockUsers.find(u => u.email === email)
        if (!found) return false
        set({ user: found, isAuthenticated: true })
        return true
      },
      loginAsRole: (role: Role) => {
        const found = mockUsers.find(u => u.role === role)
        if (found) set({ user: found, isAuthenticated: true })
      },
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    { name: 'halaqa-auth' }
  )
)
