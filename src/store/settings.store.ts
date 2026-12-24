import { create } from 'zustand'
import { api } from '../api'
import type { Settings } from '../interfaces/settings.interface'

interface SettingsState {
  settings: Settings | null // null until first loaded
  fetchSettings: () => Promise<void>
  saveSettings: (data: Settings) => Promise<void>
}

export const useSettingsStore = create<SettingsState>()((set) => ({
  settings: null,

  fetchSettings: async () => {
    set({ settings: await api<Settings>('/settings') })
  },

  saveSettings: async (data) => {
    set({ settings: await api<Settings>('/settings', 'PUT', data) })
  },
}))
