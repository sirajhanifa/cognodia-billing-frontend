import type { RouteObject } from 'react-router'
import { RequireLogin } from '../components'
import BillingPage from '../modules/billing/BillingPage'

// All routes of the billing module
export const billingRoutes: RouteObject[] = [
  { path: '/billing', element: <RequireLogin><BillingPage /></RequireLogin> },
]
