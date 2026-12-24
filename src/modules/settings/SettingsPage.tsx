import { useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import CircularProgress from '@mui/material/CircularProgress'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Form, Input, PageHeader } from '../../components'
import type { Settings } from '../../interfaces/settings.interface'
import { useSettingsStore } from '../../store/settings.store'

// The form is separate, so it can start from the loaded settings
function SettingsForm({ settings }: { settings: Settings }) {
  const saveSettings = useSettingsStore((state) => state.saveSettings)
  const [form, setForm] = useState(settings)
  const [result, setResult] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  function change(values: Partial<Settings>) {
    setForm({ ...form, ...values })
    setResult(null)
  }

  function handleSave() {
    saveSettings(form)
      .then(() => setResult({ type: 'success', text: 'Settings saved' }))
      .catch((err: Error) => setResult({ type: 'error', text: err.message }))
  }

  return (
    <Paper sx={{ p: 3, maxWidth: 720, borderRadius: '14px' }}>
      <Typography sx={{ fontSize: 16, fontWeight: 700 }}>Expiry warnings</Typography>
      <Typography color="text.secondary" sx={{ mb: 3, fontSize: 13 }}>
        In the messages, {'{name}'} is the institution, {'{days}'} the number of days and {'{date}'} the expiry date.
      </Typography>

      {result && (
        <Alert severity={result.type} sx={{ mb: 2 }}>
          {result.text}
        </Alert>
      )}

      <Form onSubmit={handleSave} submitLabel="Save settings">
        <Input
          label="Warning days before expiry date"
          type="number"
          value={Number.isNaN(form.warningDays) ? '' : form.warningDays}
          onChange={(e) => change({ warningDays: e.target.value === '' ? NaN : Number(e.target.value) })}
          slotProps={{ htmlInput: { min: 0, max: 365, step: 1 } }}
          required
        />
        <Input
          label="Warning message before expiry"
          value={form.beforeExpiryMessage}
          onChange={(e) => change({ beforeExpiryMessage: e.target.value })}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          multiline
          minRows={2}
        />
        <Input
          label="Warning message after expiry"
          value={form.afterExpiryMessage}
          onChange={(e) => change({ afterExpiryMessage: e.target.value })}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          multiline
          minRows={2}
        />
        <Box>
          <FormControlLabel
            control={<Checkbox checked={form.autoInactive} onChange={(e) => change({ autoInactive: e.target.checked })} />}
            label="Automatically make institutions inactive after expiry"
          />
        </Box>
      </Form>
    </Paper>
  )
}

function SettingsPage() {
  const { settings, fetchSettings } = useSettingsStore()
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    fetchSettings()
      .then(() => setLoaded(true))
      .catch((err: Error) => setError(err.message))
  }, [fetchSettings])

  return (
    <>
      <PageHeader title="Settings" />
      {error && <Alert severity="error">{error}</Alert>}
      {!error && !loaded && <CircularProgress />}
      {loaded && settings && <SettingsForm settings={settings} />}
    </>
  )
}

export default SettingsPage
