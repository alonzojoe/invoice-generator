import { useRef, type ReactNode } from 'react'
import { deriveExportFileName, type Invoice } from '@/entities/invoice'
import { DownloadPdfButton } from '@/features/export-pdf'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui'
import { InvoiceDocument } from './invoice_document'

type Props = {
  invoice: Invoice
  trigger: ReactNode
}

export function PreviewDialog({ invoice, trigger }: Props) {
  const docRef = useRef<HTMLDivElement>(null)
  const filename = deriveExportFileName(invoice.billingStart, invoice.from.name)

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="flex max-h-[90vh] flex-col gap-4 sm:max-w-[860px]">
        <DialogHeader>
          <DialogTitle>Preview &amp; export</DialogTitle>
          <DialogDescription>
            This is exactly how your PDF will look.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto rounded-md bg-bg p-4">
          <div ref={docRef} className="mx-auto w-fit shadow-lg">
            <InvoiceDocument invoice={invoice} />
          </div>
        </div>

        <div className="flex justify-end">
          <DownloadPdfButton targetRef={docRef} filename={filename} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
