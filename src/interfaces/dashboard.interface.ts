import type { Institution } from './institution.interface'

export interface InstitutionSummary extends Institution {
  students: number | null // null when its database could not be read
  staff: number | null
}

export interface Dashboard {
  totals: {
    institutions: number
    active: number
    inactive: number
    students: number
    staff: number
  }
  institutions: InstitutionSummary[]
}
