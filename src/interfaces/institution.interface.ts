export interface Institution {
  _id: string
  name: string
  code: string
  dbName: string
  status: 'active' | 'inactive'
  expiryDate?: string | null
  lastBillingDate?: string | null
}

// One institute (main or child) inside an institution's database
export interface Institute {
  _id: string
  type: 'main' | 'child' | 'other'
  name: string
  code: string
  logo: string | null
  active: boolean
  profile: Record<string, string | string[] | null | undefined> // address, contacts, ...
  students: number
  staff: number
  departments: { _id: string; code?: string; name?: string }[]
  programs: { _id: string; code?: string; name?: string; degree?: string; duration?: number }[]
  campuses: { _id: string; name?: string }[]
  staffByRole: { role: string; count: number }[]
}

export interface InstitutionProfile {
  institution: Institution
  totals: {
    childInstitutes: number
    students: number
    staff: number
    departments: number
    programs: number
    campuses: number
  }
  unlinked: { students: number; staff: number }
  institutes: Institute[]
}
