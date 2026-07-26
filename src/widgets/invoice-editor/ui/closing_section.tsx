import { useId } from 'react'
import type { Invoice } from '@/entities/invoice'
import { Field, ImageDropField, Input, Textarea } from '@/shared/ui'

type Props = {
  invoice: Invoice
  onChange: (patch: Partial<Invoice>) => void
}

export function ClosingSection({ invoice, onChange }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4">
      <Field label="Closing message" htmlFor={`${id}-msg`}>
        <Textarea
          id={`${id}-msg`}
          rows={2}
          value={invoice.closingMessage}
          onChange={(e) => onChange({ closingMessage: e.target.value })}
          placeholder="Thank you for the opportunity to work with your team."
        />
      </Field>
      <ImageDropField
        label="Signature image (optional)"
        value={invoice.signatureImage}
        onChange={(signatureImage) => onChange({ signatureImage })}
      />
      <Field label="Sign-off name" htmlFor={`${id}-name`}>
        <Input
          id={`${id}-name`}
          value={invoice.signOffName}
          onChange={(e) => onChange({ signOffName: e.target.value })}
          placeholder="Joenell C. Alonzo"
        />
      </Field>
    </div>
  )
}
