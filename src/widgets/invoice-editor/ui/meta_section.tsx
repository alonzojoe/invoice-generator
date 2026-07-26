import { useId } from 'react'
import { Field, Input } from '@/shared/ui'
import type { InvoiceForm } from '../model/use_invoice_form'

type Props = {
  form: InvoiceForm
}

export function MetaSection({ form }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <form.Field name="invoiceNumber">
        {(field) => (
          <Field label="Invoice number" htmlFor={`${id}-num`} className="sm:col-span-2">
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
          <Field label="Invoice date" htmlFor={`${id}-date`} className="sm:col-span-2">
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
  )
}
