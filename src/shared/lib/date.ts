function parseISO(iso: string): Date | null {
  if (!iso) return null
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

// Local date parts, not toISOString(), to avoid a UTC off-by-one day.
export function toISODate(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

export function startOfMonth(ref: Date): Date {
  return new Date(ref.getFullYear(), ref.getMonth(), 1)
}

export function endOfMonth(ref: Date): Date {
  return new Date(ref.getFullYear(), ref.getMonth() + 1, 0)
}

// "2026-06-30" -> "June 30, 2026"; blank/invalid -> "".
export function formatDate(iso: string): string {
  const d = parseISO(iso)
  if (!d) return ''
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Within one month -> "June 1 – 30, 2026"; across months -> "<full> – <full>".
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
