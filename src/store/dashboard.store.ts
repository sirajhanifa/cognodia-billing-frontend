import { create } from 'zustand'
import { api } from '../api'
import type { Dashboard } from '../interfaces/dashboard.interface'

interface DashboardState {
  dashboard: Dashboard | null // null until first loaded
  fetchDashboard: () => Promise<void>
}

export const useDashboardStore = create<DashboardState>()((set) => ({
  dashboard: null,

  fetchDashboard: async () => {
    set({ dashboard: await api<Dashboard>('/dashboard') })
  },
}))
