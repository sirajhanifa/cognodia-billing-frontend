import type { RouteObject } from 'react-router'
import { RequireLogin } from '../components'
import SettingsPage from '../modules/settings/SettingsPage'

// All routes of the settings module
export const settingsRoutes: RouteObject[] = [
  { path: '/settings', element: <RequireLogin><SettingsPage /></RequireLogin> },
]
