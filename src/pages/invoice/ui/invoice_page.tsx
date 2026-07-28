import { useEffect, useState } from 'react'
import { useStore } from '@tanstack/react-form'
import { KeyRoundIcon } from 'lucide-react'
import { currentMonthDates } from '@/entities/invoice'
import { InvoiceEditor, applyInvoice, useInvoiceForm } from '@/widgets/invoice-editor'
import { InvoiceDocument, PreviewDialog } from '@/widgets/invoice-preview'
import { QuickFillDialog, loadEncryptedPreset } from '@/features/quick-fill'
import { Button, Logo } from '@/shared/ui'

const PREVIEW_SCALE = 0.6
const A4_WIDTH = 794
const A4_HEIGHT = 1123

export function InvoicePage() {
  const form = useInvoiceForm()
  const invoice = useStore(form.store, (s) => s.values)

  const [encryptedPreset, setEncryptedPreset] = useState<string | null>(null)
  const [unlockOpen, setUnlockOpen] = useState(false)

  useEffect(() => {
    let active = true
    loadEncryptedPreset().then((value) => {
      if (active) setEncryptedPreset(value)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <div className="flex items-center gap-2">
            {encryptedPreset ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setUnlockOpen(true)}
                aria-label="Fill with saved details"
                title="Fill with saved details"
                // Comfortable thumb target on a phone; back to the header's rhythm above md.
                className="size-10 md:size-8"
              >
                <KeyRoundIcon />
              </Button>
            ) : null}
            <PreviewDialog
              invoice={invoice}
              trigger={
                <Button
                  type="button"
                  className="bg-brand text-brand-fg hover:bg-brand/90"
                >
                  Preview &amp; Export
                </Button>
              }
            />
          </div>
        </div>
      </header>

      {encryptedPreset ? (
        <QuickFillDialog
          open={unlockOpen}
          onOpenChange={setUnlockOpen}
          envelope={encryptedPreset}
          onUnlocked={(preset) => applyInvoice(form, { ...preset, ...currentMonthDates() })}
        />
      ) : null}

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
          <InvoiceEditor form={form} />

          <aside className="hidden lg:block">
            <div className="sticky top-8">
              <p className="mb-3 text-sm font-medium text-muted-foreground">Live preview</p>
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
