import { useState } from 'react'
import { createEmptyInvoice, type Invoice } from '@/entities/invoice'
import { InvoiceEditor } from '@/widgets/invoice-editor'
import { InvoiceDocument, PreviewDialog } from '@/widgets/invoice-preview'
import { Button } from '@/shared/ui'

const PREVIEW_SCALE = 0.6
const A4_WIDTH = 794
const A4_HEIGHT = 1123

export function InvoicePage() {
  const [invoice, setInvoice] = useState<Invoice>(createEmptyInvoice)

  function handleChange(patch: Partial<Invoice>) {
    setInvoice((inv) => ({ ...inv, ...patch }))
  }

  const previewTrigger = <Button type="button">Preview &amp; Export</Button>

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <h1 className="text-lg font-semibold tracking-tight">Invoice Generator</h1>
          <PreviewDialog invoice={invoice} trigger={previewTrigger} />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
          <InvoiceEditor invoice={invoice} onChange={handleChange} />

          <aside className="hidden lg:block">
            <div className="sticky top-8">
              <p className="mb-3 text-sm font-medium text-muted-foreground">
                Live preview
              </p>
              <div
                className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
                style={{ width: A4_WIDTH * PREVIEW_SCALE, height: A4_HEIGHT * PREVIEW_SCALE }}
              >
                <div
                  className="origin-top-left"
                  style={{ transform: `scale(${PREVIEW_SCALE})` }}
                >
                  <InvoiceDocument invoice={invoice} />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
