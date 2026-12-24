import { useEffect, useMemo, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import { Download } from 'lucide-react'
import { api } from '../../api'
import { Button, Input, PageHeader, Select, Table } from '../../components'
import type { TableColumn } from '../../interfaces/component.interface'
import type { Institution } from '../../interfaces/institution.interface'
import { useInstitutionStore } from '../../store/institution.store'
import { useSettingsStore } from '../../store/settings.store'
import { downloadCsv } from '../../utils/csv'
import { daysUntil, formatDate } from '../../utils/expiry'

interface PaymentRow {
  _id: string
  institution: { _id: string; name: string; code: string } | null // null when the institution was deleted
  paymentDate: string
  method: string
  invoiceNumber: string
  amount: number
  expiryDate: string
}

const methodOptions = [
  { value: '', label: 'All methods' },
  { value: 'cash', label: 'Cash' },
  { value: 'upi', label: 'UPI' },
  { value: 'bank_transfer', label: 'Bank transfer' },
  { value: 'cheque', label: 'Cheque' },
  { value: 'card', label: 'Card' },
  { value: 'other', label: 'Other' },
]
const methodLabel = (m: string) => methodOptions.find((o) => o.value === m)?.label ?? m
const money = (n: number) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })
const dateProps = { inputLabel: { shrink: true } }
const stamp = () => new Date().toISOString().slice(0, 10)

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <Paper sx={{ p: 2, borderRadius: '14px', flex: 1, minWidth: 160 }}>
      <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: 26, fontWeight: 700, lineHeight: 1.2 }}>{value}</Typography>
    </Paper>
  )
}

function PaymentsReport() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [method, setMethod] = useState('')
  const [rows, setRows] = useState<PaymentRow[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const query = new URLSearchParams({ ...(from && { from }), ...(to && { to }), ...(method && { method }) })
    let ignore = false // a newer filter may finish first
    api<PaymentRow[]>(`/reports/payments?${query}`)
      .then((data) => !ignore && (setRows(data), setError('')))
      .catch((err: Error) => !ignore && setError(err.message))
    return () => {
      ignore = true
    }
  }, [from, to, method])

  const stats = useMemo(() => {
    const list = rows ?? []
    const total = list.reduce((sum, p) => sum + p.amount, 0)
    const institutions = new Set(list.map((p) => p.institution?._id)).size
    return { total, count: list.length, institutions, average: list.length ? total / list.length : 0 }
  }, [rows])

  // Total per method, shown as chips
  const byMethod = useMemo(() => {
    const totals = new Map<string, number>()
    for (const p of rows ?? []) totals.set(p.method, (totals.get(p.method) ?? 0) + p.amount)
    return [...totals].sort((a, b) => b[1] - a[1])
  }, [rows])

  const columns: TableColumn<PaymentRow>[] = [
    { key: 'paymentDate', label: 'Paid on', render: (p) => formatDate(p.paymentDate) },
    {
      key: 'institution',
      label: 'Institution',
      render: (p) => (
        <Box>
          <Typography sx={{ fontWeight: 600, fontSize: 13.5 }}>{p.institution?.name ?? 'Deleted institution'}</Typography>
          {p.institution && (
            <Typography color="text.secondary" sx={{ fontSize: 12 }}>
              {p.institution.code}
            </Typography>
          )}
        </Box>
      ),
    },
    { key: 'invoiceNumber', label: 'Invoice' },
    { key: 'method', label: 'Method', render: (p) => methodLabel(p.method) },
    { key: 'amount', label: 'Amount', align: 'right', render: (p) => <b>{money(p.amount)}</b> },
    { key: 'expiryDate', label: 'Valid until', render: (p) => formatDate(p.expiryDate) },
  ]

  function exportCsv() {
    downloadCsv(
      `payments-report-${stamp()}.csv`,
      ['Paid on', 'Institution', 'Code', 'Invoice', 'Method', 'Amount', 'Valid until'],
      (rows ?? []).map((p) => [
        p.paymentDate.slice(0, 10),
        p.institution?.name ?? 'Deleted institution',
        p.institution?.code ?? '',
        p.invoiceNumber,
        methodLabel(p.method),
        p.amount,
        p.expiryDate.slice(0, 10),
      ]),
    )
  }

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2, borderRadius: '12px' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' } }}>
          <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} slotProps={dateProps} />
          <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} slotProps={dateProps} />
          <Select label="Method" options={methodOptions} value={method} onChange={(e) => setMethod(e.target.value)} />
          <Button variant="outlined" startIcon={<Download size={16} />} disabled={!rows?.length} onClick={exportCsv} sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            Export CSV
          </Button>
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <Tile label="Total collected" value={rows ? money(stats.total) : '—'} />
        <Tile label="Payments" value={rows ? String(stats.count) : '—'} />
        <Tile label="Institutions paid" value={rows ? String(stats.institutions) : '—'} />
        <Tile label="Average payment" value={rows ? money(stats.average) : '—'} />
      </Stack>

      {byMethod.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 600 }}>
            By method:
          </Typography>
          {byMethod.map(([m, total]) => (
            <Chip key={m} size="small" variant="outlined" color="primary" label={`${methodLabel(m)} · ${money(total)}`} sx={{ fontWeight: 600 }} />
          ))}
        </Stack>
      )}

      <Table columns={columns} rows={rows ?? []} getRowId={(p) => p._id} emptyMessage={rows ? 'No payments for this filter' : 'Loading...'} />
    </Stack>
  )
}

type ExpiryFilter = 'all' | 'expired' | 'soon' | 'valid' | 'none'

function ExpiryReport() {
  const { institutions, fetchInstitutions } = useInstitutionStore()
  const { settings, fetchSettings } = useSettingsStore()
  const [filter, setFilter] = useState<ExpiryFilter>('all')
  const [error, setError] = useState('')
  const soonDays = settings?.warningDays ?? 30

  useEffect(() => {
    fetchInstitutions().catch((err: Error) => setError(err.message))
    fetchSettings().catch(() => {})
  }, [fetchInstitutions, fetchSettings])

  const stateOf = (i: Institution): Exclude<ExpiryFilter, 'all'> => {
    if (!i.expiryDate) return 'none'
    const days = daysUntil(i.expiryDate)
    return days < 0 ? 'expired' : days <= soonDays ? 'soon' : 'valid'
  }

  // Closest expiry first, institutions without a date last
  const rows = useMemo(() => {
    const list = (institutions ?? []).filter((i) => filter === 'all' || stateOf(i) === filter)
    return list.sort((a, b) => (a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity) - (b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [institutions, filter, soonDays])

  const labels = { expired: 'Expired', soon: 'Expiring soon', valid: 'Valid', none: 'No expiry set' }
  const colors = { expired: 'error', soon: 'warning', valid: 'success', none: 'default' } as const

  const columns: TableColumn<Institution>[] = [
    { key: 'name', label: 'Institution', render: (i) => <b>{i.name}</b> },
    { key: 'code', label: 'Code' },
    { key: 'lastBillingDate', label: 'Last payment', render: (i) => formatDate(i.lastBillingDate) },
    { key: 'expiryDate', label: 'Expiry date', render: (i) => formatDate(i.expiryDate) },
    {
      key: '_id',
      label: 'Days left',
      render: (i) => (i.expiryDate ? daysUntil(i.expiryDate) : '—'),
    },
    {
      key: 'status',
      label: 'Status',
      render: (i) => <Chip size="small" variant="outlined" color={colors[stateOf(i)]} label={labels[stateOf(i)]} sx={{ fontWeight: 600 }} />,
    },
  ]

  function exportCsv() {
    downloadCsv(
      `expiry-report-${stamp()}.csv`,
      ['Institution', 'Code', 'Last payment', 'Expiry date', 'Days left', 'Status'],
      rows.map((i) => [i.name, i.code, i.lastBillingDate?.slice(0, 10) ?? '', i.expiryDate?.slice(0, 10) ?? '', i.expiryDate ? daysUntil(i.expiryDate) : '', labels[stateOf(i)]]),
    )
  }

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2, borderRadius: '12px' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' } }}>
          <Select
            label="Status"
            value={filter}
            onChange={(e) => setFilter(e.target.value as ExpiryFilter)}
            options={[
              { value: 'all', label: 'All institutions' },
              { value: 'expired', label: 'Expired' },
              { value: 'soon', label: `Expiring soon (${soonDays} days)` },
              { value: 'valid', label: 'Valid' },
              { value: 'none', label: 'No expiry set' },
            ]}
          />
          <Button variant="outlined" startIcon={<Download size={16} />} disabled={rows.length === 0} onClick={exportCsv} sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            Export CSV
          </Button>
        </Stack>
      </Paper>
      {error && <Alert severity="error">{error}</Alert>}
      <Table columns={columns} rows={rows} getRowId={(i) => i._id} emptyMessage={institutions ? 'No institutions match' : 'Loading...'} />
    </Stack>
  )
}

function ReportsPage() {
  const [tab, setTab] = useState<'payments' | 'expiry'>('payments')

  return (
    <>
      <PageHeader title="Reports" />
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Tab value="payments" label="Payments" sx={{ fontWeight: 700 }} />
        <Tab value="expiry" label="Expiry" sx={{ fontWeight: 700 }} />
      </Tabs>
      {tab === 'payments' ? <PaymentsReport /> : <ExpiryReport />}
    </>
  )
}

export default ReportsPage
