import { useId } from 'react'
import type { Invoice } from '@/entities/invoice'
import { Field, Input, Textarea } from '@/shared/ui'

type Props = {
  invoice: Invoice
  onChange: (patch: Partial<Invoice>) => void
}

export function NoteSection({ invoice, onChange }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4">
      <Field label="Note" htmlFor={`${id}-note`}>
        <Textarea
          id={`${id}-note`}
          rows={2}
          value={invoice.note}
          onChange={(e) => onChange({ note: e.target.value })}
          placeholder="Full daily breakdown is available in the attached timesheet."
        />
      </Field>
      <Field label="Note link (optional)" htmlFor={`${id}-link`}>
        <Input
          id={`${id}-link`}
          type="url"
          value={invoice.noteLink}
          onChange={(e) => onChange({ noteLink: e.target.value })}
          placeholder="https://…"
        />
      </Field>
    </div>
  )
}
