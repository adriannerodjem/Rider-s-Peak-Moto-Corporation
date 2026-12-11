const STORAGE_KEY = 'riders-peak.workspace.v1'

/**
 * Read the last saved workspace snapshot from this browser.
 * Returns null when nothing usable has been stored yet.
 */
export function loadWorkspace() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.version !== 1 || !parsed.data) return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Persist a workspace snapshot. Returns the ISO timestamp that was written,
 * or null when storage is unavailable (private mode, quota, etc.).
 */
export function saveWorkspace(data) {
  if (typeof window === 'undefined') return null
  try {
    const savedAt = new Date().toISOString()
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, savedAt, data }),
    )
    return savedAt
  } catch {
    return null
  }
}

export function clearWorkspace() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage failures — the session still works in memory.
  }
}

export function formatClock(iso) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })
}

export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString('en-PH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
