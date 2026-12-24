import { useEffect, useMemo, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { CircleDollarSign, History, Search } from 'lucide-react'
import { Button, Form, Input, Modal, PageHeader, Select, Table } from '../../components'
import { api } from '../../api'
import type { Payment, PaymentInput, PaymentMethod } from '../../interfaces/billing.interface'
import type { TableColumn } from '../../interfaces/component.interface'
import type { Institution } from '../../interfaces/institution.interface'
import { useInstitutionStore } from '../../store/institution.store'
import { useSettingsStore } from '../../store/settings.store'
import { daysUntil, formatDate } from '../../utils/expiry'
import { sky } from '../../theme'

type Filter = 'all' | 'active' | 'expiring' | 'expired'
type BillingState = 'active' | 'expiring' | 'expired' | 'none'

const DEFAULT_EXPIRY_SOON_DAYS = 30

const methodOptions: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'upi', label: 'UPI' },
  { value: 'bank_transfer', label: 'Bank transfer' },
  { value: 'cheque', label: 'Cheque' },
  { value: 'card', label: 'Card' },
  { value: 'other', label: 'Other' },
]
const methodLabel = (m: string) => methodOptions.find((o) => o.value === m)?.label ?? m

const formatAmount = (n: number) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })
const todayInput = () => new Date().toISOString().slice(0, 10)

// Where an institution stands, based only on its expiry date
function getState(i: Institution, soonDays: number): BillingState {
  if (!i.expiryDate) return 'none'
  const days = daysUntil(i.expiryDate)
  if (days < 0) return 'expired'
  return days <= soonDays ? 'expiring' : 'active'
}

const stateChip: Record<BillingState, { label: string; color: 'success' | 'warning' | 'error' | 'default' }> = {
  active: { label: 'Active', color: 'success' },
  expiring: { label: 'Expiring soon', color: 'warning' },
  expired: { label: 'Expired', color: 'error' },
  none: { label: 'No expiry set', color: 'default' },
}

const emptyPayment = (): PaymentInput => ({ paymentDate: todayInput(), method: 'upi', invoiceNumber: '', amount: '', expiryDate: '' })
const dateProps = { inputLabel: { shrink: true } }

function BillingPage() {
  const { institutions, fetchInstitutions } = useInstitutionStore()
  const { settings, fetchSettings } = useSettingsStore()
  const soonDays = settings?.warningDays ?? DEFAULT_EXPIRY_SOON_DAYS
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const [paying, setPaying] = useState<Institution | null>(null)
  const [form, setForm] = useState<PaymentInput>(emptyPayment())
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [historyOf, setHistoryOf] = useState<Institution | null>(null)
  const [history, setHistory] = useState<Payment[] | null>(null)
  const [historyError, setHistoryError] = useState('')

  useEffect(() => {
    fetchInstitutions().catch((err: Error) => setError(err.message))
    fetchSettings().catch(() => {})
  }, [fetchInstitutions, fetchSettings])

  const counts = useMemo(() => {
    const c = { all: 0, active: 0, expiring: 0, expired: 0 }
    for (const i of institutions ?? []) {
      c.all++
      const s = getState(i, soonDays)
      if (s === 'active') c.active++
      if (s === 'expiring') c.expiring++
      if (s === 'expired') c.expired++
    }
    return c
  }, [institutions, soonDays])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (institutions ?? []).filter((i) => {
      const s = getState(i, soonDays)
      // "Active" means paid up and not about to expire; expiring soon has its own tab
      if (filter !== 'all' && s !== filter) return false
      return !q || [i.name, i.code, i.dbName].some((v) => v.toLowerCase().includes(q))
    })
  }, [institutions, filter, search, soonDays])

  function openPayment(institution: Institution) {
    setForm({ ...emptyPayment(), expiryDate: institution.expiryDate && daysUntil(institution.expiryDate) >= 0 ? institution.expiryDate.slice(0, 10) : '' })
    setFormError('')
    setPaying(institution)
  }

  function savePayment() {
    if (!paying) return
    setSaving(true)
    setFormError('')
    api(`/institutions/${paying._id}/payments`, 'POST', { ...form, amount: Number(form.amount) })
      .then(() => fetchInstitutions())
      .then(() => setPaying(null))
      .catch((err: Error) => setFormError(err.message))
      .finally(() => setSaving(false))
  }

  function openHistory(institution: Institution) {
    setHistoryOf(institution)
    setHistory(null)
    setHistoryError('')
    api<Payment[]>(`/institutions/${institution._id}/payments`)
      .then(setHistory)
      .catch((err: Error) => setHistoryError(err.message))
  }

  const columns: TableColumn<Institution>[] = [
    {
      key: 'name',
      label: 'Institution',
      render: (row) => (
        <Box>
          <Typography sx={{ fontWeight: 600, fontSize: 13.5 }}>{row.name}</Typography>
          <Typography color="text.secondary" sx={{ fontSize: 12 }}>
            {row.code}
          </Typography>
        </Box>
      ),
    },
    { key: 'lastBillingDate', label: 'Last payment', render: (row) => formatDate(row.lastBillingDate) },
    {
      key: 'expiryDate',
      label: 'Expiry date',
      render: (row) => {
        const state = getState(row, soonDays)
        const days = row.expiryDate ? daysUntil(row.expiryDate) : null
        return (
          <Box sx={{ whiteSpace: 'nowrap' }}>
            <Box sx={{ color: state === 'expired' ? 'error.main' : undefined }}>{formatDate(row.expiryDate)}</Box>
            {days !== null && (
              <Typography color="text.secondary" sx={{ fontSize: 11.5 }}>
                {days < 0 ? `${-days} day${days === -1 ? '' : 's'} ago` : days === 0 ? 'Today' : `in ${days} day${days === 1 ? '' : 's'}`}
              </Typography>
            )}
          </Box>
        )
      },
    },
    {
      key: 'status',
      label: 'Billing status',
      render: (row) => {
        const { label, color } = stateChip[getState(row, soonDays)]
        return <Chip size="small" label={label} color={color} variant="outlined" sx={{ fontWeight: 600 }} />
      },
    },
    {
      key: '_id',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
          <Tooltip title="Add payment">
            <Button size="small" startIcon={<CircleDollarSign size={15} />} onClick={() => openPayment(row)} sx={{ py: 0.5, px: 1.5 }}>
              Payment
            </Button>
          </Tooltip>
          <Tooltip title="Payment history">
            <IconButton size="small" color="primary" aria-label={`Payment history of ${row.name}`} onClick={() => openHistory(row)}>
              <History size={17} />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ]

  const historyTotal = (history ?? []).reduce((sum, p) => sum + p.amount, 0)

  const historyColumns: TableColumn<Payment>[] = [
    { key: 'paymentDate', label: 'Paid on', render: (p) => formatDate(p.paymentDate) },
    { key: 'invoiceNumber', label: 'Invoice' },
    { key: 'method', label: 'Method', render: (p) => methodLabel(p.method) },
    { key: 'amount', label: 'Amount', align: 'right', render: (p) => <b>{formatAmount(p.amount)}</b> },
    { key: 'expiryDate', label: 'Valid until', render: (p) => formatDate(p.expiryDate) },
  ]

  return (
    <>
      <PageHeader title="Billing" />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 2, borderRadius: '12px' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { md: 'center' } }}>
          <ToggleButtonGroup
            exclusive
            size="small"
            color="primary"
            value={filter}
            onChange={(_, value: Filter | null) => value && setFilter(value)}
            aria-label="Filter by billing status"
            sx={{ flexWrap: 'wrap' }}
          >
            {([
              ['all', 'All'],
              ['active', 'Active'],
              ['expiring', 'Expiring soon'],
              ['expired', 'Expired'],
            ] as const).map(([value, label]) => (
              <ToggleButton key={value} value={value} sx={{ px: 2, textTransform: 'none', fontWeight: 600 }}>
                {label}
                <Chip
                  size="small"
                  label={institutions ? counts[value] : '–'}
                  sx={{ ml: 1, height: 20, fontSize: 11.5, fontWeight: 700, bgcolor: sky[100], color: 'primary.main' }}
                />
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          <Input
            placeholder="Search by name, code or database"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ maxWidth: { md: 340 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} />
                  </InputAdornment>
                ),
              },
              htmlInput: { 'aria-label': 'Search institutions' },
            }}
          />
        </Stack>
        <Typography color="text.secondary" sx={{ fontSize: 12, mt: 1.5 }}>
          Expiring soon = expires within {soonDays} days.
        </Typography>
      </Paper>

      <Table
        columns={columns}
        rows={rows}
        getRowId={(row) => row._id}
        emptyMessage={!institutions ? 'Loading...' : search || filter !== 'all' ? 'No institutions match your filter' : 'No institutions yet'}
      />

      {/* Add payment */}
      <Modal open={paying !== null} title="Add payment" maxWidth="sm" onClose={() => !saving && setPaying(null)}>
        {paying && (
          <Box sx={{ mb: 2.5, p: 1.5, borderRadius: '10px', bgcolor: sky[50], border: 1, borderColor: 'divider' }}>
            <Typography sx={{ fontWeight: 700 }}>{paying.name}</Typography>
            <Typography color="text.secondary" sx={{ fontSize: 12.5 }}>
              {paying.code} · Current expiry: {formatDate(paying.expiryDate)}
            </Typography>
          </Box>
        )}
        {formError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {formError}
          </Alert>
        )}
        <Form onSubmit={savePayment} onCancel={() => setPaying(null)} submitLabel={saving ? 'Saving...' : 'Save payment'}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Input label="Date of payment" type="date" required value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} slotProps={dateProps} />
            <Select label="Method" required options={methodOptions} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as PaymentMethod })} />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Input label="Invoice number" required value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
            <Input
              label="Amount"
              type="number"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> }, htmlInput: { min: 0.01, step: 'any' } }}
            />
          </Stack>
          <Input
            label="New expiry date"
            type="date"
            required
            value={form.expiryDate}
            onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            slotProps={dateProps}
            helperText="Saving updates the institution's last billing and expiry dates."
          />
        </Form>
      </Modal>

      {/* Payment history */}
      <Modal open={historyOf !== null} title="Payment history" maxWidth="md" onClose={() => setHistoryOf(null)}>
        {historyOf && (
          <Stack direction="row" sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
            <Box>
              <Typography sx={{ fontWeight: 700 }}>{historyOf.name}</Typography>
              <Typography color="text.secondary" sx={{ fontSize: 12.5 }}>
                {historyOf.code}
              </Typography>
            </Box>
            {history && history.length > 0 && (
              <Box sx={{ textAlign: 'right' }}>
                <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                  Total paid ({history.length})
                </Typography>
                <Typography sx={{ fontWeight: 700, fontSize: 20 }}>{formatAmount(historyTotal)}</Typography>
              </Box>
            )}
          </Stack>
        )}
        {historyError && <Alert severity="error">{historyError}</Alert>}
        {!historyError && !history && <Skeleton variant="rounded" height={120} />}
        {history && <Table columns={historyColumns} rows={history} getRowId={(p) => p._id} emptyMessage="No payments recorded yet" />}
      </Modal>
    </>
  )
}

export default BillingPage
