import { BrowserRouter, Navigate, useRoutes } from 'react-router'
import { authRoutes } from './auth.routes'
import { backupRoutes } from './backup.routes'
import { billingRoutes } from './billing.routes'
import { dashboardRoutes } from './dashboard.routes'
import { institutionRoutes } from './institution.routes'
import { reportRoutes } from './report.routes'
import { settingsRoutes } from './settings.routes'

// Each module has its own routes file in this folder. Add new modules to this list.
function AppRoutes() {
  return useRoutes([
    ...authRoutes,
    ...dashboardRoutes,
    ...institutionRoutes,
    ...billingRoutes,
    ...reportRoutes,
    ...backupRoutes,
    ...settingsRoutes,
    // Any other address goes to the login page
    { path: '*', element: <Navigate to="/login" replace /> },
  ])
}

function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default AppRouter
