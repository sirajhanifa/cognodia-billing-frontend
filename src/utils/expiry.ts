import type { Institution } from '../interfaces/institution.interface'
import type { Settings } from '../interfaces/settings.interface'

// "2026-12-31T00:00:00.000Z" -> "31 Dec 2026"
export function formatDate(date?: string | null) {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

// Whole days from today to the date. Negative means it has passed.
export function daysUntil(date: string) {
  const now = new Date()
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((new Date(date).getTime() - today) / 86_400_000)
}

// The warning for one institution, or null when there is nothing to warn about
export function getExpiryWarning(institution: Institution, settings: Settings) {
  if (!institution.expiryDate) return null
  const days = daysUntil(institution.expiryDate)
  if (days > settings.warningDays) return null

  const expired = days < 0
  const message = (expired ? settings.afterExpiryMessage : settings.beforeExpiryMessage)
    .replaceAll('{name}', institution.name)
    .replaceAll('{days}', String(Math.abs(days)))
    .replaceAll('{date}', formatDate(institution.expiryDate))

  return { expired, days, message }
}
