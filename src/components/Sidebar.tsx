import { NavLink } from 'react-router'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import ListItemButton from '@mui/material/ListItemButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { LogOut } from 'lucide-react'
import logo from '../assets/logo.svg'
import { sky } from '../theme'
import Button from './Button'
import { menuItems } from './menuItems'

interface SidebarProps {
  isDrawer: boolean // true on small screens
  open: boolean // only used by the drawer
  collapsed: boolean // icons only
  onClose: () => void
  onLogout: () => void
}

function Sidebar({ isDrawer, open, collapsed, onClose, onLogout }: SidebarProps) {
  const width = collapsed ? 84 : 256
  const resize = 'width 0.35s cubic-bezier(0.16, 1, 0.3, 1)'

  return (
    <Drawer
      variant={isDrawer ? 'temporary' : 'permanent'}
      open={open}
      onClose={onClose}
      sx={isDrawer ? undefined : { width, flexShrink: 0, transition: resize }}
      slotProps={{
        paper: {
          sx: { width, overflow: 'hidden', border: 'none', borderRight: 1, borderColor: 'divider', transition: resize },
        },
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5, p: 1.5 }}>
        {/* Brand card */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 1.5,
            minHeight: 60,
            px: collapsed ? 0 : 1.5,
            border: 1,
            borderColor: sky[200],
            borderRadius: '16px',
            background: `linear-gradient(180deg, #ffffff 0%, ${sky[50]} 100%)`,
            boxShadow: '0 4px 12px rgba(30, 136, 229, 0.08)',
            whiteSpace: 'nowrap',
          }}
        >
          <Box component="img" src={logo} alt="Cognodia" sx={{ width: 36, height: 36 }} />
          {!collapsed && (
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em' }}>COGNODIA</Typography>
              <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                Billing Portal
              </Typography>
            </Box>
          )}
        </Box>

        {/* Menu: takes the free height, so Logout stays at the bottom */}
        <Box component="nav" sx={{ flex: 1, minHeight: 0, display: 'grid', alignContent: 'start', gap: '2px', overflowX: 'hidden', overflowY: 'auto' }}>
          {menuItems.map(({ label, path, icon: Icon }) => (
            <Tooltip key={path} title={collapsed ? label : ''} placement="right">
              <ListItemButton
                component={NavLink}
                to={path}
                onClick={onClose}
                aria-label={label}
                sx={{
                  minHeight: 36,
                  gap: 1.25,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  px: collapsed ? 0 : 1.25,
                  py: 0,
                  border: '1px solid transparent',
                  borderRadius: '9px',
                  color: 'text.secondary',
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  transition: 'background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease',
                  '& > *': { flexShrink: 0, transition: 'transform 0.15s ease' },
                  '&:hover': { bgcolor: sky[100] },
                  '&:hover > *': { transform: collapsed ? 'none' : 'translateX(2px)' },
                  '&.active': { bgcolor: sky[100], borderColor: sky[300], color: sky[800], fontWeight: 700 },
                }}
              >
                <Icon size={16} />
                {!collapsed && <span>{label}</span>}
              </ListItemButton>
            </Tooltip>
          ))}
        </Box>

        <Button
          color="error"
          variant="outlined"
          aria-label="Logout"
          onClick={onLogout}
          sx={{
            height: 38,
            minWidth: 0,
            gap: 1,
            justifyContent: collapsed ? 'center' : 'flex-start',
            borderRadius: '14px',
            bgcolor: '#fdecec',
            borderColor: '#f8c9c9',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <LogOut size={17} />
          {!collapsed && 'Logout'}
        </Button>
      </Box>
    </Drawer>
  )
}

export default Sidebar
