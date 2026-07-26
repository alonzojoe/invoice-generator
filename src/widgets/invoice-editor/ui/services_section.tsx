import { useId, useState } from 'react'
import { computeTotals, type Invoice, type WorkSummary } from '@/entities/invoice'
import { formatMoney, parseRateToCents } from '@/shared/lib'
import { Field, Input, Textarea } from '@/shared/ui'

type Props = {
  invoice: Invoice
  onChange: (patch: Partial<Invoice>) => void
}

function toInt(s: string): number | null {
  const t = s.trim()
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : null
}

function toNum(s: string): number | null {
  const t = s.trim()
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) ? Math.max(0, n) : null
}

export function ServicesSection({ invoice, onChange }: Props) {
  const id = useId()
  const { work } = invoice
  const totals = computeTotals(work)

  const [rateStr, setRateStr] = useState(
    work.hourlyRateCents == null ? '' : String(work.hourlyRateCents / 100),
  )
  const [daysStr, setDaysStr] = useState(
    work.workingDays == null ? '' : String(work.workingDays),
  )
  const [hoursStr, setHoursStr] = useState(
    work.hoursPerDay == null ? '' : String(work.hoursPerDay),
  )

  function patchWork(p: Partial<WorkSummary>) {
    onChange({ work: { ...work, ...p } })
  }

  return (
    <div className="grid gap-4">
      <Field label="Description of services" htmlFor={`${id}-desc`}>
        <Textarea
          id={`${id}-desc`}
          rows={3}
          value={invoice.serviceDescription}
          onChange={(e) => onChange({ serviceDescription: e.target.value })}
          placeholder="Frontend developer work rendered for client…"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Hourly rate" htmlFor={`${id}-rate`}>
          <Input
            id={`${id}-rate`}
            inputMode="decimal"
            value={rateStr}
            onChange={(e) => {
              setRateStr(e.target.value)
              patchWork({ hourlyRateCents: parseRateToCents(e.target.value) })
            }}
            placeholder="8.00"
          />
        </Field>
        <Field label="Working days" htmlFor={`${id}-days`}>
          <Input
            id={`${id}-days`}
            type="number"
            min={0}
            value={daysStr}
            onChange={(e) => {
              setDaysStr(e.target.value)
              patchWork({ workingDays: toInt(e.target.value) })
            }}
            placeholder="22"
          />
        </Field>
        <Field label="Hours per day" htmlFor={`${id}-hpd`}>
          <Input
            id={`${id}-hpd`}
            type="number"
            min={0}
            value={hoursStr}
            onChange={(e) => {
              setHoursStr(e.target.value)
              patchWork({ hoursPerDay: toNum(e.target.value) })
            }}
            placeholder="6"
          />
        </Field>
      </div>

      <div className="rounded-md border border-border bg-muted px-4 py-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total hours worked</span>
          <span className="font-medium text-ink">{totals.totalHours} hours</span>
        </div>
        <div className="mt-1 flex justify-between">
          <span className="text-muted-foreground">Total amount due</span>
          <span className="font-bold text-ink">
            {formatMoney(totals.amountCents, invoice.payment.currency)}
          </span>
        </div>
      </div>
    </div>
  )
}
