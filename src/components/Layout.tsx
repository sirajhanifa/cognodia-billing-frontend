import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useAuthStore } from '../store/auth.store'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

// Side menu + top bar + page content. Wrap every page (except login) with this.
function Layout({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)
  const { pathname } = useLocation()
  const isDrawer = useMediaQuery('(max-width:1020px)', { noSsr: true }) // small screen: menu slides in
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [refreshCount, setRefreshCount] = useState(0)

  function handleToggle() {
    if (isDrawer) setDrawerOpen(true)
    else setCollapsed(!collapsed)
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        isDrawer={isDrawer}
        open={!isDrawer || drawerOpen}
        collapsed={collapsed && !isDrawer}
        onClose={() => setDrawerOpen(false)}
        onLogout={handleLogout}
      />

      {/* minWidth 0 stops a wide table from pushing the page sideways */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Topbar
          isDrawer={isDrawer}
          collapsed={collapsed}
          onToggle={handleToggle}
          onRefresh={() => setRefreshCount(refreshCount + 1)}
          onLogout={handleLogout}
        />
        {/* A new key reloads the page: on page change (with a fade) and on Refresh */}
        <Box
          component="main"
          key={`${pathname}-${refreshCount}`}
          sx={{
            maxWidth: 1240,
            mx: 'auto',
            px: { xs: 2, sm: 3.5 },
            py: { xs: 2, sm: 3 },
            animation: 'page-in 0.3s ease',
            '@keyframes page-in': { from: { opacity: 0, transform: 'translateY(8px)' } },
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  )
}

export default Layout
