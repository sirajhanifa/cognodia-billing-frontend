import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value?: number // undefined while loading
  icon: LucideIcon
  color: string // icon color
  tint: string // light background behind the icon
}

function StatCard({ label, value, icon: Icon, color, tint }: StatCardProps) {
  return (
    <Paper sx={{ p: 2, borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
      <Box>
        <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography sx={{ mt: 0.5, fontSize: 30, fontWeight: 700, lineHeight: 1.2 }}>
          {value === undefined ? <Skeleton width={56} /> : value.toLocaleString('en-IN')}
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: '10px', color, bgcolor: tint }}>
        <Icon size={20} />
      </Box>
    </Paper>
  )
}

export default StatCard
