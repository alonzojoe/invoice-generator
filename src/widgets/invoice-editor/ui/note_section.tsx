import { useId } from 'react'
import { Field, Input, Textarea } from '@/shared/ui'
import type { InvoiceForm } from '../model/use_invoice_form'

type Props = {
  form: InvoiceForm
}

export function NoteSection({ form }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4">
      <form.Field name="note">
        {(field) => (
          <Field label="Note" htmlFor={`${id}-note`}>
            <Textarea
              id={`${id}-note`}
              rows={2}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="noteLink">
        {(field) => (
          <Field
            label="Timesheet link (optional)"
            htmlFor={`${id}-link`}
            hint="Turns the word “timesheet” in the note into a link."
          >
            <Input
              id={`${id}-link`}
              type="url"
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
