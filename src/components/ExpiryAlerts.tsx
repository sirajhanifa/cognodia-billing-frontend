import { useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import type { Institution } from '../interfaces/institution.interface'
import { useSettingsStore } from '../store/settings.store'
import { getExpiryWarning } from '../utils/expiry'

// Shows the configured warning for every institution that is near or past expiry
function ExpiryAlerts({ institutions }: { institutions: Institution[] }) {
  const { settings, fetchSettings } = useSettingsStore()

  useEffect(() => {
    // Warnings are extra information: the page still works if they cannot load
    fetchSettings().catch(() => {})
  }, [fetchSettings])

  if (!settings) return null

  const warnings = institutions.flatMap((institution) => {
    const warning = getExpiryWarning(institution, settings)
    return warning?.message ? [{ id: institution._id, ...warning }] : []
  })
  if (warnings.length === 0) return null

  return (
    <Stack spacing={1} sx={{ mb: 2 }}>
      {warnings.map((warning) => (
        <Alert key={warning.id} severity={warning.expired ? 'error' : 'warning'}>
          {warning.message}
        </Alert>
      ))}
    </Stack>
  )
}

export default ExpiryAlerts
