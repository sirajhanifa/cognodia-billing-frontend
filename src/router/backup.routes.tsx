import type { RouteObject } from 'react-router'
import { RequireLogin } from '../components'
import BackupsPage from '../modules/backups/BackupsPage'

// All routes of the backups module
export const backupRoutes: RouteObject[] = [
  { path: '/backups', element: <RequireLogin><BackupsPage /></RequireLogin> },
]
