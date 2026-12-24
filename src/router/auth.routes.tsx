import type { RouteObject } from 'react-router'
import LoginPage from '../modules/auth/LoginPage'

// All routes of the auth module
export const authRoutes: RouteObject[] = [{ path: '/login', element: <LoginPage /> }]
