import { useId } from 'react'
import type { Invoice } from '@/entities/invoice'
import { Field, Input } from '@/shared/ui'

type Props = {
  invoice: Invoice
  onChange: (patch: Partial<Invoice>) => void
}

export function MetaSection({ invoice, onChange }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Invoice number" htmlFor={`${id}-num`} className="sm:col-span-2">
        <Input
          id={`${id}-num`}
          value={invoice.invoiceNumber}
          onChange={(e) => onChange({ invoiceNumber: e.target.value })}
          placeholder="INV-007"
        />
      </Field>
      <Field label="Invoice date" htmlFor={`${id}-date`} className="sm:col-span-2">
        <Input
          id={`${id}-date`}
          type="date"
          value={invoice.invoiceDate}
          onChange={(e) => onChange({ invoiceDate: e.target.value })}
        />
      </Field>
      <Field label="Billing period start" htmlFor={`${id}-bs`}>
        <Input
          id={`${id}-bs`}
          type="date"
          value={invoice.billingStart}
          onChange={(e) => onChange({ billingStart: e.target.value })}
        />
      </Field>
      <Field label="Billing period end" htmlFor={`${id}-be`}>
        <Input
          id={`${id}-be`}
          type="date"
          value={invoice.billingEnd}
          onChange={(e) => onChange({ billingEnd: e.target.value })}
        />
      </Field>
    </div>
  )
}
