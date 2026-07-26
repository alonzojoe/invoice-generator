import { useId } from 'react'
import type { Invoice } from '@/entities/invoice'
import { Field, Input, Textarea } from '@/shared/ui'

type Props = {
  invoice: Invoice
  onChange: (patch: Partial<Invoice>) => void
}

export function PartiesSection({ invoice, onChange }: Props) {
  const id = useId()
  const { from, to } = invoice
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="grid gap-4">
        <Field label="Your full name" htmlFor={`${id}-fn`}>
          <Input
            id={`${id}-fn`}
            value={from.name}
            onChange={(e) => onChange({ from: { ...from, name: e.target.value } })}
            placeholder="Joenell C. Alonzo"
          />
        </Field>
        <Field label="Your address" htmlFor={`${id}-fa`}>
          <Textarea
            id={`${id}-fa`}
            rows={3}
            value={from.address}
            onChange={(e) => onChange({ from: { ...from, address: e.target.value } })}
          />
        </Field>
      </div>
      <div className="grid gap-4">
        <Field label="Client company" htmlFor={`${id}-tn`}>
          <Input
            id={`${id}-tn`}
            value={to.name}
            onChange={(e) => onChange({ to: { ...to, name: e.target.value } })}
            placeholder="PROMEET"
          />
        </Field>
        <Field label="Client address" htmlFor={`${id}-ta`}>
          <Textarea
            id={`${id}-ta`}
            rows={3}
            value={to.address}
            onChange={(e) => onChange({ to: { ...to, address: e.target.value } })}
          />
        </Field>
      </div>
    </div>
  )
}
