import type { RouteObject } from 'react-router'
import { RequireLogin } from '../components'
import DashboardPage from '../modules/dashboard/DashboardPage'

// All routes of the dashboard module
export const dashboardRoutes: RouteObject[] = [
  { path: '/dashboard', element: <RequireLogin><DashboardPage /></RequireLogin> },
]
