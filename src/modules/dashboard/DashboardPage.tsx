import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Building2, CircleCheck, CircleSlash, GraduationCap, Users } from 'lucide-react'
import { ExpiryAlerts, PageHeader, StatCard, Table } from '../../components'
import type { TableColumn } from '../../interfaces/component.interface'
import type { InstitutionSummary } from '../../interfaces/dashboard.interface'
import { useDashboardStore } from '../../store/dashboard.store'

const columns: TableColumn<InstitutionSummary>[] = [
  {
    key: 'name',
    label: 'Institution',
    render: (row) => (
      <Link component={RouterLink} to={`/institutions/${row._id}`} underline="hover" sx={{ fontWeight: 600 }}>
        {row.name}
      </Link>
    ),
  },
  { key: 'code', label: 'Code' },
  {
    key: 'status',
    label: 'Status',
    render: (row) => (
      <Chip
        size="small"
        variant="outlined"
        label={row.status === 'active' ? 'Active' : 'Inactive'}
        color={row.status === 'active' ? 'success' : 'default'}
        sx={{ fontWeight: 600 }}
      />
    ),
  },
  { key: 'students', label: 'Students', align: 'right', render: (row) => row.students?.toLocaleString('en-IN') ?? 'Unavailable' },
  { key: 'staff', label: 'Staff', align: 'right', render: (row) => row.staff?.toLocaleString('en-IN') ?? 'Unavailable' },
]

function DashboardPage() {
  const { dashboard, fetchDashboard } = useDashboardStore()
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboard().catch((err: Error) => setError(err.message))
  }, [fetchDashboard])

  const totals = dashboard?.totals
  const blue = { color: '#1565c0', tint: '#e8f3fd' }

  const cards = [
    { label: 'Institutions', value: totals?.institutions, icon: Building2, ...blue },
    { label: 'Active', value: totals?.active, icon: CircleCheck, color: '#1b7a3d', tint: '#e3f6e9' },
    { label: 'Inactive', value: totals?.inactive, icon: CircleSlash, color: '#975a00', tint: '#fff4dc' },
    { label: 'Total students', value: totals?.students, icon: GraduationCap, ...blue },
    { label: 'Total staff', value: totals?.staff, icon: Users, ...blue },
  ]

  return (
    <>
      <PageHeader title="Dashboard" />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <ExpiryAlerts institutions={dashboard?.institutions ?? []} />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </Box>

      <Typography component="h2" sx={{ mt: 4, mb: 1.5, fontSize: 16, fontWeight: 700 }}>
        Students and staff by institution
      </Typography>
      <Table
        columns={columns}
        rows={dashboard?.institutions ?? []}
        getRowId={(row) => row._id}
        emptyMessage={dashboard ? 'No institutions yet' : error ? 'Could not load data' : 'Loading...'}
      />
    </>
  )
}

export default DashboardPage
