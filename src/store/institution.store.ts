import { create } from 'zustand'
import { api } from '../api'
import type { Institution, InstitutionProfile } from '../interfaces/institution.interface'

interface InstitutionState {
  institutions: Institution[] | null // null until first loaded
  profile: InstitutionProfile | null
  fetchInstitutions: () => Promise<void>
  fetchProfile: (id: string) => Promise<void>
  saveInstitution: (data: Omit<Institution, '_id'>, id: string | null) => Promise<void>
  setStatus: (id: string, status: Institution['status']) => Promise<void>
  deleteInstitution: (id: string) => Promise<void>
}

// Errors are not caught here: each page catches them and shows its own message
export const useInstitutionStore = create<InstitutionState>()((set, get) => ({
  institutions: null,
  profile: null,

  fetchInstitutions: async () => {
    set({ institutions: await api<Institution[]>('/institutions') })
  },

  fetchProfile: async (id) => {
    set({ profile: null })
    set({ profile: await api<InstitutionProfile>(`/institutions/${id}/profile`) })
  },

  // No id means a new institution
  saveInstitution: async (data, id) => {
    await api(id ? `/institutions/${id}` : '/institutions', id ? 'PUT' : 'POST', data)
    await get().fetchInstitutions()
  },

  // Manual activate / inactivate
  setStatus: async (id, status) => {
    await api(`/institutions/${id}/status`, 'PATCH', { status })
    await get().fetchInstitutions()
  },

  deleteInstitution: async (id) => {
    await api(`/institutions/${id}`, 'DELETE')
    await get().fetchInstitutions()
  },
}))
