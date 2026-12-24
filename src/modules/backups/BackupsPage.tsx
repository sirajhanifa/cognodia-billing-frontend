import { useCallback, useEffect, useMemo, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { Download, History, Search } from 'lucide-react'
import { api, API_URL } from '../../api'
import { Button, Input, Modal, PageHeader, Table } from '../../components'
import type { TableColumn } from '../../interfaces/component.interface'
import type { Institution } from '../../interfaces/institution.interface'
import { useInstitutionStore } from '../../store/institution.store'
import { formatDate } from '../../utils/expiry'

interface Backup {
  _id: string
  fileName: string
  sizeBytes: number
  collections: number
  documents: number
  createdAt: string
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
const formatDateTime = (date: string) =>
  `${formatDate(date)}, ${new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`

// api() only reads JSON, so the file download has its own request
async function downloadFile(institution: Institution) {
  const token = localStorage.getItem('token')
  const response = await fetch(`${API_URL}/backups/${institution._id}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (response.status === 401) {
    localStorage.removeItem('token')
    window.location.assign('/login')
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw new Error(data?.message ?? 'Backup failed')
  }
  const name = /filename="(.+?)"/.exec(response.headers.get('Content-Disposition') ?? '')?.[1] ?? `${institution.code}-backup.json.gz`
  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

function BackupsPage() {
  const { institutions, fetchInstitutions } = useInstitutionStore()
  const [latest, setLatest] = useState<Record<string, Backup>>({})
  const [search, setSearch] = useState('')
  const [running, setRunning] = useState<string | null>(null) // id being backed up
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [historyOf, setHistoryOf] = useState<Institution | null>(null)
  const [history, setHistory] = useState<Backup[] | null>(null)
  const [historyError, setHistoryError] = useState('')

  const loadLatest = useCallback(() => api<Record<string, Backup>>('/backups/latest').then(setLatest), [])

  useEffect(() => {
    Promise.all([fetchInstitutions(), loadLatest()]).catch((err: Error) => setMessage({ type: 'error', text: err.message }))
  }, [fetchInstitutions, loadLatest])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (institutions ?? []).filter((i) => !q || [i.name, i.code, i.dbName].some((v) => v.toLowerCase().includes(q)))
  }, [institutions, search])

  async function backup(institution: Institution) {
    setRunning(institution._id)
    setMessage(null)
    try {
      await downloadFile(institution)
      await loadLatest()
      setMessage({ type: 'success', text: `Backup of ${institution.name} downloaded.` })
    } catch (err) {
      setMessage({ type: 'error', text: (err as Error).message })
    } finally {
      setRunning(null)
    }
  }

  function openHistory(institution: Institution) {
    setHistoryOf(institution)
    setHistory(null)
    setHistoryError('')
    api<Backup[]>(`/backups/${institution._id}`).then(setHistory).catch((err: Error) => setHistoryError(err.message))
  }

  const columns: TableColumn<Institution>[] = [
    {
      key: 'name',
      label: 'Institution',
      render: (row) => (
        <Box>
          <Typography sx={{ fontWeight: 600, fontSize: 13.5 }}>{row.name}</Typography>
          <Typography color="text.secondary" sx={{ fontSize: 12 }}>
            {row.code} · {row.dbName}
          </Typography>
        </Box>
      ),
    },
    {
      key: 'lastBillingDate',
      label: 'Last backup',
      render: (row) => {
        const b = latest[row._id]
        return b ? (
          <Box sx={{ whiteSpace: 'nowrap' }}>
            <Box>{formatDateTime(b.createdAt)}</Box>
            <Typography color="text.secondary" sx={{ fontSize: 11.5 }}>
              {formatSize(b.sizeBytes)} · {b.documents.toLocaleString('en-IN')} records
            </Typography>
          </Box>
        ) : (
          <Typography color="text.secondary" sx={{ fontSize: 13 }}>
            Never
          </Typography>
        )
      },
    },
    {
      key: '_id',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
          <Button size="small" startIcon={<Download size={15} />} loading={running === row._id} disabled={running !== null} onClick={() => backup(row)} sx={{ py: 0.5, px: 1.5 }}>
            Backup
          </Button>
          <Tooltip title="Backup history">
            <IconButton size="small" color="primary" aria-label={`Backup history of ${row.name}`} onClick={() => openHistory(row)}>
              <History size={17} />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ]

  const historyColumns: TableColumn<Backup>[] = [
    { key: 'createdAt', label: 'Date', render: (b) => formatDateTime(b.createdAt) },
    { key: 'collections', label: 'Collections' },
    { key: 'documents', label: 'Records', render: (b) => b.documents.toLocaleString('en-IN') },
    { key: 'sizeBytes', label: 'Size', align: 'right', render: (b) => formatSize(b.sizeBytes) },
  ]

  return (
    <>
      <PageHeader title="Backups" />

      <Alert severity="info" sx={{ mb: 2 }}>
        A backup downloads the institution's entire database as a compressed .json.gz file. It contains private data
        (including password hashes and mail/SMS settings), so keep the file safe. Large databases can take a while.
      </Alert>

      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 2, borderRadius: '12px' }}>
        <Input
          placeholder="Search by name, code or database"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ maxWidth: 340 }}
          slotProps={{
            input: { startAdornment: <InputAdornment position="start"><Search size={16} /></InputAdornment> },
            htmlInput: { 'aria-label': 'Search institutions' },
          }}
        />
      </Paper>

      <Table columns={columns} rows={rows} getRowId={(r) => r._id} emptyMessage={!institutions ? 'Loading...' : search ? 'No institutions match' : 'No institutions yet'} />

      <Modal open={historyOf !== null} title="Backup history" maxWidth="sm" onClose={() => setHistoryOf(null)}>
        {historyOf && <Typography sx={{ fontWeight: 700, mb: 2 }}>{historyOf.name}</Typography>}
        {historyError && <Alert severity="error">{historyError}</Alert>}
        {!historyError && !history && <Skeleton variant="rounded" height={100} />}
        {history && <Table columns={historyColumns} rows={history} getRowId={(b) => b._id} emptyMessage="No backups taken yet" />}
      </Modal>
    </>
  )
}

export default BackupsPage
