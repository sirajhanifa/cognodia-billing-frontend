import { Building2, LayoutDashboard, Receipt, Settings, BarChart3, DatabaseBackup } from 'lucide-react'

// Add new pages to the side menu here
export const menuItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Institutions', path: '/institutions', icon: Building2 },
  { label: 'Billing', path: '/billing', icon: Receipt },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
  { label: 'Backups', path: '/backups', icon: DatabaseBackup },
  { label: 'Settings', path: '/settings', icon: Settings },
]
