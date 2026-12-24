import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import { Eye, Pencil, Power, Trash2 } from 'lucide-react'
import { Button, ConfirmDialog, ExpiryAlerts, Form, Input, Modal, PageHeader, Select, Table } from '../../components'
import type { TableColumn } from '../../interfaces/component.interface'
import type { Institution } from '../../interfaces/institution.interface'
import { useInstitutionStore } from '../../store/institution.store'
import { useSettingsStore } from '../../store/settings.store'
import { daysUntil, formatDate } from '../../utils/expiry'

const emptyForm: Omit<Institution, '_id'> = { name: '', code: '', dbName: '', status: 'active', expiryDate: '', lastBillingDate: '' }

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

function InstitutionListPage() {
  const { institutions, fetchInstitutions, saveInstitution, setStatus, deleteInstitution } = useInstitutionStore()
  const warningDays = useSettingsStore((state) => state.settings?.warningDays) ?? 30
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null) // null means adding
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Institution | null>(null)
  const [toggling, setToggling] = useState<Institution | null>(null) // waiting to activate / inactivate
  const [error, setError] = useState('')

  function showError(err: Error) {
    setError(err.message)
  }

  useEffect(() => {
    fetchInstitutions().catch((err: Error) => setError(err.message))
  }, [fetchInstitutions])

  function openForm(institution?: Institution) {
    // A date field needs the value as YYYY-MM-DD
    setForm(
      institution
        ? {
            ...institution,
            expiryDate: institution.expiryDate?.slice(0, 10) ?? '',
            lastBillingDate: institution.lastBillingDate?.slice(0, 10) ?? '',
          }
        : emptyForm,
    )
    setEditingId(institution?._id ?? null)
    setError('')
    setIsFormOpen(true)
  }

  function handleSave() {
    saveInstitution(form, editingId)
      .then(() => {
        setIsFormOpen(false)
        setError('')
      })
      .catch(showError)
  }

  function handleToggle() {
    setError('')
    setStatus(toggling!._id, toggling!.status === 'active' ? 'inactive' : 'active').catch(showError)
    setToggling(null)
  }

  function handleDelete() {
    deleteInstitution(deleting!._id).catch(showError)
    setDeleting(null)
  }

  const columns: TableColumn<Institution>[] = [
    {
      key: 'name',
      label: 'Name',
      render: (row) => (
        <Link component={RouterLink} to={`/institutions/${row._id}`} underline="hover" sx={{ fontWeight: 600 }}>
          {row.name}
        </Link>
      ),
    },
    { key: 'code', label: 'Code' },
    { key: 'dbName', label: 'Database' },
    { key: 'lastBillingDate', label: 'Last billing', render: (row) => formatDate(row.lastBillingDate) },
    {
      key: 'expiryDate',
      label: 'Expiry date',
      render: (row) => {
        const days = row.expiryDate ? daysUntil(row.expiryDate) : null
        const expired = days !== null && days < 0
        const soon = days !== null && days >= 0 && days <= warningDays
        return (
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', whiteSpace: 'nowrap' }}>
            <Box sx={{ color: expired ? 'error.main' : undefined }}>{formatDate(row.expiryDate)}</Box>
            {soon && (
              <Chip
                size="small"
                color="warning"
                variant="outlined"
                label={days === 0 ? 'Expires today' : `Expiring in ${days}d`}
                sx={{ fontWeight: 600 }}
              />
            )}
          </Stack>
        )
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Chip
          size="small"
          label={row.status === 'active' ? 'Active' : 'Inactive'}
          color={row.status === 'active' ? 'success' : 'default'}
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    {
      key: '_id',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
          <Tooltip title="View">
            <IconButton size="small" color="primary" aria-label={`View ${row.name}`} component={RouterLink} to={`/institutions/${row._id}`}>
              <Eye size={16} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton size="small" color="primary" aria-label={`Edit ${row.name}`} onClick={() => openForm(row)}>
              <Pencil size={16} />
            </IconButton>
          </Tooltip>
          <Tooltip title={row.status === 'active' ? 'Make inactive' : 'Make active'}>
            <IconButton
              size="small"
              color={row.status === 'active' ? 'warning' : 'success'}
              aria-label={`${row.status === 'active' ? 'Inactivate' : 'Activate'} ${row.name}`}
              onClick={() => setToggling(row)}
            >
              <Power size={16} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" color="error" aria-label={`Delete ${row.name}`} onClick={() => setDeleting(row)}>
              <Trash2 size={16} />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Institutions" action={<Button onClick={() => openForm()}>Add institution</Button>} />

      {error && !isFormOpen && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <ExpiryAlerts institutions={institutions ?? []} />

      <Table columns={columns} rows={institutions ?? []} getRowId={(row) => row._id} emptyMessage={institutions ? 'No institutions yet' : 'Loading...'} />

      <Modal open={isFormOpen} title={editingId ? 'Edit institution' : 'Add institution'} onClose={() => setIsFormOpen(false)}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Form onSubmit={handleSave} onCancel={() => setIsFormOpen(false)}>
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          <Input
            label="Database name"
            value={form.dbName}
            onChange={(e) => setForm({ ...form, dbName: e.target.value })}
            required
          />
          <Input
            label="Last billing date"
            type="date"
            value={form.lastBillingDate}
            onChange={(e) => setForm({ ...form, lastBillingDate: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Input
            label="Expiry date"
            type="date"
            value={form.expiryDate}
            onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Select
            label="Status"
            options={statusOptions}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as Institution['status'] })}
          />
        </Form>
      </Modal>

      <ConfirmDialog
        open={toggling !== null}
        title={toggling?.status === 'active' ? 'Make inactive' : 'Make active'}
        message={`Make ${toggling?.name} ${toggling?.status === 'active' ? 'inactive' : 'active'}?`}
        onConfirm={handleToggle}
        onCancel={() => setToggling(null)}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete institution"
        message={`Delete ${deleting?.name} from billing? Its own database is not changed.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  )
}

export default InstitutionListPage
