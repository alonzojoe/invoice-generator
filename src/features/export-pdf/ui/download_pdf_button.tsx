import { useState, type RefObject } from 'react'
import { Button } from '@/shared/ui'
import { exportInvoicePdf } from '../lib/export_invoice_pdf'

type Props<T extends HTMLElement> = {
  targetRef: RefObject<T | null>
  filename: string
}

export function DownloadPdfButton<T extends HTMLElement>({ targetRef, filename }: Props<T>) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleClick() {
    const node = targetRef.current
    if (!node) return
    setBusy(true)
    setError('')
    try {
      await exportInvoicePdf(node, filename)
    } catch {
      setError('Could not generate the PDF. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-1">
      <Button type="button" onClick={() => void handleClick()} disabled={busy}>
        {busy ? 'Generating…' : 'Download PDF'}
      </Button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
