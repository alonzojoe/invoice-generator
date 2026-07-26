function monthYear(billingStart: string): string {
  if (!billingStart) return ''
  const d = new Date(`${billingStart}T00:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// "June 2026 Invoice - Joenell Alonzo"; degrades gracefully when either input is blank.
export function deriveInvoiceTitle(billingStart: string, senderName: string): string {
  const period = monthYear(billingStart)
  const name = senderName.trim()
  const left = period ? `${period} Invoice` : 'Invoice'
  return name ? `${left} - ${name}` : left
}

export function deriveExportFileName(billingStart: string, senderName: string): string {
  return `${deriveInvoiceTitle(billingStart, senderName)}.pdf`
}
