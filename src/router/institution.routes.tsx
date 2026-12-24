import type { RouteObject } from 'react-router'
import { RequireLogin } from '../components'
import InstitutionDetailPage from '../modules/institution/InstitutionDetailPage'
import InstitutionListPage from '../modules/institution/InstitutionListPage'

// All routes of the institution module
export const institutionRoutes: RouteObject[] = [
  { path: '/institutions', element: <RequireLogin><InstitutionListPage /></RequireLogin> },
  { path: '/institutions/:id', element: <RequireLogin><InstitutionDetailPage /></RequireLogin> },
]
