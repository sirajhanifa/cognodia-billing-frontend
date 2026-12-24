import { useState } from 'react'
import { useLocation } from 'react-router'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import { LogOut, Menu as MenuIcon, PanelLeftClose, PanelLeftOpen, RefreshCw } from 'lucide-react'
import { useAuthStore } from '../store/auth.store'
import { sky } from '../theme'
import Button from './Button'
import { menuItems } from './menuItems'

interface TopbarProps {
  isDrawer: boolean
  collapsed: boolean
  onToggle: () => void
  onRefresh: () => void
  onLogout: () => void
}

function Topbar({ isDrawer, collapsed, onToggle, onRefresh, onLogout }: TopbarProps) {
  const { pathname } = useLocation()
  const [profileButton, setProfileButton] = useState<HTMLElement | null>(null) // set while the dropdown is open
  const user = useAuthStore((state) => state.user)
  const name = user?.name ?? 'Account'
  const title = menuItems.find((item) => pathname.startsWith(item.path))?.label
  const ToggleIcon = isDrawer ? MenuIcon : collapsed ? PanelLeftOpen : PanelLeftClose

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 'appBar',
        minHeight: 60,
        px: { xs: 1.5, sm: 2.5 },
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 1,
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <IconButton aria-label={isDrawer ? 'Open menu' : 'Toggle sidebar'} onClick={onToggle} sx={{ borderRadius: 2 }}>
          <ToggleIcon size={18} />
        </IconButton>
        <Divider orientation="vertical" sx={{ height: 22 }} />
        <Typography sx={{ fontSize: 15, fontWeight: 700 }}>{title}</Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        {/* On a phone only the refresh icon is shown */}
        <Button variant="outlined" aria-label="Refresh" onClick={onRefresh} sx={{ height: 40, minWidth: 40, gap: 1 }}>
          <RefreshCw size={16} />
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
            Refresh
          </Box>
        </Button>

        {/* Profile card: opens the dropdown */}
        <Button
          variant="text"
          color="inherit"
          aria-label="Profile menu"
          onClick={(e) => setProfileButton(e.currentTarget)}
          sx={{ minWidth: 0, gap: 1.1, py: 0.5, pl: 0.6, pr: { xs: 0.6, sm: 1.25 }, border: 1, borderColor: sky[200], borderRadius: '12px' }}
        >
          <Avatar
            variant="rounded"
            sx={{ width: 32, height: 32, borderRadius: '10px', fontSize: 12, fontWeight: 800, bgcolor: sky[100], border: 1, borderColor: sky[300], color: sky[800] }}
          >
            {name.slice(0, 2).toUpperCase()}
          </Avatar>
          <Box sx={{ display: { xs: 'none', sm: 'grid' }, textAlign: 'left', lineHeight: 1.25 }}>
            <Box component="strong" sx={{ fontSize: 13 }}>
              {name}
            </Box>
            <Box component="span" sx={{ fontSize: 11, color: 'text.secondary' }}>
              {user?.email}
            </Box>
          </Box>
        </Button>

        <Menu
          anchorEl={profileButton}
          open={profileButton !== null}
          onClose={() => setProfileButton(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { sx: { minWidth: 180, mt: 0.5 } } }}
        >
          <MenuItem onClick={onLogout} sx={{ gap: 1.25, fontSize: 14, fontWeight: 600, color: 'error.main' }}>
            <LogOut size={16} />
            Logout
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  )
}

export default Topbar
