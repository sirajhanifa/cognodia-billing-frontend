import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import Layout from './Layout'

// Shows the page only to a logged-in user
function RequireLogin({ children }: { children: ReactNode }) {
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />
  return <Layout>{children}</Layout>
}

export default RequireLogin
