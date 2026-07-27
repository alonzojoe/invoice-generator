import { useState } from 'react'
import { useStore } from '@tanstack/react-form'
import { InvoiceEditor, applyInvoice, useInvoiceForm } from '@/widgets/invoice-editor'
import { InvoiceDocument, PreviewDialog } from '@/widgets/invoice-preview'
import { QuickFillDialog, getEncryptedPreset, useSecretKnock } from '@/features/quick-fill'
import { Button, Logo } from '@/shared/ui'

const PREVIEW_SCALE = 0.6
const A4_WIDTH = 794
const A4_HEIGHT = 1123

const KNOCK_PRESSES = 3
// Gap allowed between consecutive presses. Generous enough for a deliberate
// three-press without a stopwatch, short enough that stray clicks never add up.
const KNOCK_WINDOW_MS = 1200

export function InvoicePage() {
  const form = useInvoiceForm()
  const invoice = useStore(form.store, (s) => s.values)

  const encryptedPreset = getEncryptedPreset()
  const [unlockOpen, setUnlockOpen] = useState(false)
  const handleLogoPress = useSecretKnock({
    presses: KNOCK_PRESSES,
    windowMs: KNOCK_WINDOW_MS,
    onUnlock: () => setUnlockOpen(true),
  })

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={encryptedPreset ? handleLogoPress : undefined}
            aria-label="Invoicely DEV"
            className="rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Logo />
          </button>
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
      </header>

      {encryptedPreset ? (
        <QuickFillDialog
          open={unlockOpen}
          onOpenChange={setUnlockOpen}
          envelope={encryptedPreset}
          onUnlocked={(preset) => applyInvoice(form, preset)}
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
