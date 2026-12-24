import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { ArrowLeft, BookOpen, Building2, GraduationCap, Layers, MapPin, Users } from 'lucide-react'
import { Button, ExpiryAlerts, StatCard, Table } from '../../components'
import type { TableColumn } from '../../interfaces/component.interface'
import type { Institute } from '../../interfaces/institution.interface'
import { useInstitutionStore } from '../../store/institution.store'
import { formatDate } from '../../utils/expiry'
import InstituteDetails from './InstituteDetails'

const typeLabels = { main: 'Main', child: 'Child', other: 'Other' }

function InstitutionDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { profile, fetchProfile } = useInstitutionStore()
  const [selectedId, setSelectedId] = useState('') // empty means the main institute
  const [error, setError] = useState('')
  const detailsRef = useRef<HTMLDivElement>(null)

  // Ignore a profile that belongs to another institution
  const data = profile?.institution._id === id ? profile : null

  useEffect(() => {
    fetchProfile(id!).catch((err: Error) => setError(err.message))
  }, [id, fetchProfile])

  const back = (
    <Button variant="text" onClick={() => navigate('/institutions')} sx={{ mb: 1.5, px: 1, gap: 0.75 }}>
      <ArrowLeft size={16} />
      Institutions
    </Button>
  )

  if (error || !data) {
    return (
      <>
        {back}
        {error ? <Alert severity="error">{error}</Alert> : <CircularProgress sx={{ display: 'block', mx: 'auto', mt: 6 }} />}
      </>
    )
  }

  const { institution, totals, unlinked, institutes } = data
  const main = institutes[0] // the server puts the main institute first
  const selected = institutes.find((item) => item._id === selectedId) ?? main

  function view(instituteId: string) {
    setSelectedId(instituteId)
    detailsRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const columns: TableColumn<Institute>[] = [
    {
      key: 'name',
      label: 'Institute',
      render: (row) => (
        <Link component="button" underline="hover" onClick={() => view(row._id)} sx={{ fontSize: 'inherit', fontWeight: 600, textAlign: 'left' }}>
          {row.name}
        </Link>
      ),
    },
    { key: 'code', label: 'Code' },
    {
      key: 'type',
      label: 'Type',
      render: (row) => <Chip size="small" label={typeLabels[row.type]} color={row.type === 'main' ? 'primary' : 'default'} variant="outlined" />,
    },
    { key: 'students', label: 'Students', align: 'right' },
    { key: 'staff', label: 'Staff', align: 'right' },
    { key: 'departments', label: 'Departments', align: 'right', render: (row) => row.departments.length },
    { key: 'programs', label: 'Programs', align: 'right', render: (row) => row.programs.length },
    { key: 'campuses', label: 'Campuses', align: 'right', render: (row) => row.campuses.length },
  ]

  const cards = [
    { label: 'Child institutes', value: totals.childInstitutes, icon: Building2 },
    { label: 'Students', value: totals.students, icon: GraduationCap },
    { label: 'Staff', value: totals.staff, icon: Users },
    { label: 'Departments', value: totals.departments, icon: Layers },
    { label: 'Programs', value: totals.programs, icon: BookOpen },
    { label: 'Campuses', value: totals.campuses, icon: MapPin },
  ]

  const heading = { mt: 4, mb: 1.5, fontSize: 16, fontWeight: 700 }

  return (
    <>
      {back}
      <ExpiryAlerts institutions={[institution]} />

      {/* Header card */}
      <Paper sx={{ p: 2.5, mb: 2, borderRadius: '14px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Avatar variant="rounded" src={main.logo ?? undefined} alt={institution.name} sx={{ width: 56, height: 56 }} />
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography variant="h5" component="h1">
            {institution.name}
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: 13 }}>
            {institution.code} · Database: {institution.dbName}
            <br />
            Last billing: {formatDate(institution.lastBillingDate)} · Expiry: {formatDate(institution.expiryDate)}
          </Typography>
        </Box>
        <Chip
          label={institution.status === 'active' ? 'Active' : 'Inactive'}
          color={institution.status === 'active' ? 'success' : 'default'}
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      </Paper>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        {cards.map((card) => (
          <StatCard key={card.label} {...card} color="#1565c0" tint="#e8f3fd" />
        ))}
      </Box>

      <Typography component="h2" sx={heading}>
        Main and child institutes
      </Typography>
      {(unlinked.students > 0 || unlinked.staff > 0) && (
        <Alert severity="warning" sx={{ mb: 1.5 }}>
          {unlinked.students} students and {unlinked.staff} staff are not linked to any institute. They are counted in the totals
          but not in the rows below.
        </Alert>
      )}
      <Table columns={columns} rows={institutes} getRowId={(row) => row._id} />

      <Box ref={detailsRef} sx={{ scrollMarginTop: 72 }}>
        <Typography component="h2" sx={heading}>
          {selected.name} details
        </Typography>
        {/* The key resets the tabs when another institute is picked */}
        <InstituteDetails key={selected._id} institute={selected} />
      </Box>
    </>
  )
}

export default InstitutionDetailPage
