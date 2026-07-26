function parseISO(iso: string): Date | null {
  if (!iso) return null
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

/** "2026-06-30" -> "June 30, 2026". Blank/invalid input -> "". */
export function formatDate(iso: string): string {
  const d = parseISO(iso)
  if (!d) return ''
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Format a billing period. Within one month it collapses to "June 1 – 30, 2026";
 * across months it falls back to "<full> – <full>". Handles a single/blank endpoint.
 */
export function formatBillingPeriod(start: string, end: string): string {
  const s = parseISO(start)
  const e = parseISO(end)
  if (!s && !e) return ''
  if (!s || !e) return formatDate(start || end)
  if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
    const month = s.toLocaleDateString('en-US', { month: 'long' })
    return `${month} ${s.getDate()} – ${e.getDate()}, ${e.getFullYear()}`
  }
  return `${formatDate(start)} – ${formatDate(end)}`
}
