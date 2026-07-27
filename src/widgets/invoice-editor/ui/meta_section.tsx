import { useId } from 'react'
import { Field, Input } from '@/shared/ui'
import type { InvoiceForm } from '../model/use_invoice_form'

type Props = {
  form: InvoiceForm
}

export function MetaSection({ form }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4">
      <form.Field name="invoiceNumber">
        {(field) => (
          <Field label="Invoice number" htmlFor={`${id}-num`}>
            <Input
              id={`${id}-num`}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="invoiceDate">
        {(field) => (
          <Field label="Invoice date" htmlFor={`${id}-date`}>
            <Input
              id={`${id}-date`}
              type="date"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </Field>
        )}
      </form.Field>
      {/* auto-fit rather than sm:grid-cols-2 — the native date control clips its value
          behind the picker icon under ~150px, so the pair must stack on width, not on
          viewport breakpoint (the editor column is also squeezed by the lg preview). */}
      <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
        <form.Field name="billingStart">
          {(field) => (
            <Field label="Billing period start" htmlFor={`${id}-bs`}>
              <Input
                id={`${id}-bs`}
                type="date"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="billingEnd">
          {(field) => (
            <Field label="Billing period end" htmlFor={`${id}-be`}>
              <Input
                id={`${id}-be`}
                type="date"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
      </div>
    </div>
  )
}
