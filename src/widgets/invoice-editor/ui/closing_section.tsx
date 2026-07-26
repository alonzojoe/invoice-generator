import { useId } from 'react'
import { Field, ImageDropField, Input, Textarea } from '@/shared/ui'
import type { InvoiceForm } from '../model/use_invoice_form'

type Props = {
  form: InvoiceForm
}

export function ClosingSection({ form }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4">
      <form.Field name="closingMessage">
        {(field) => (
          <Field label="Closing message" htmlFor={`${id}-msg`}>
            <Textarea
              id={`${id}-msg`}
              rows={2}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="signatureImage">
        {(field) => (
          <ImageDropField
            label="Signature image (optional)"
            value={field.state.value}
            onChange={(image) => field.handleChange(image)}
          />
        )}
      </form.Field>
      <form.Field name="signOffName">
        {(field) => (
          <Field label="Sign-off name" htmlFor={`${id}-name`}>
            <Input
              id={`${id}-name`}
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
