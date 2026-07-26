function monthYear(billingStart: string): string {
  if (!billingStart) return ''
  const d = new Date(`${billingStart}T00:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// "June 2026 Invoice" — shown as the document header (no name).
export function deriveInvoiceHeading(billingStart: string): string {
  const period = monthYear(billingStart)
  return period ? `${period} Invoice` : 'Invoice'
}

// "June 2026 Invoice - Joenell Alonzo" — used for the export file name.
export function deriveInvoiceTitle(billingStart: string, senderName: string): string {
  const heading = deriveInvoiceHeading(billingStart)
  const name = senderName.trim()
  return name ? `${heading} - ${name}` : heading
}

export function deriveExportFileName(billingStart: string, senderName: string): string {
  return `${deriveInvoiceTitle(billingStart, senderName)}.pdf`
}
