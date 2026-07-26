import { useId } from 'react'
import { Field, Input, Textarea } from '@/shared/ui'
import type { InvoiceForm } from '../model/use_invoice_form'

type Props = {
  form: InvoiceForm
}

export function PartiesSection({ form }: Props) {
  const id = useId()
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="grid gap-4">
        <form.Field name="from.name">
          {(field) => (
            <Field label="Your full name" htmlFor={`${id}-fn`}>
              <Input
                id={`${id}-fn`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="from.address">
          {(field) => (
            <Field label="Your address" htmlFor={`${id}-fa`}>
              <Textarea
                id={`${id}-fa`}
                rows={3}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
      </div>
      <div className="grid gap-4">
        <form.Field name="to.name">
          {(field) => (
            <Field label="Client company" htmlFor={`${id}-tn`}>
              <Input
                id={`${id}-tn`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="to.address">
          {(field) => (
            <Field label="Client address" htmlFor={`${id}-ta`}>
              <Textarea
                id={`${id}-ta`}
                rows={3}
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
