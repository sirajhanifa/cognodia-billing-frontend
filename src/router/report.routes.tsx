import type { RouteObject } from 'react-router'
import { RequireLogin } from '../components'
import ReportsPage from '../modules/reports/ReportsPage'

// All routes of the reports module
export const reportRoutes: RouteObject[] = [
  { path: '/reports', element: <RequireLogin><ReportsPage /></RequireLogin> },
]
