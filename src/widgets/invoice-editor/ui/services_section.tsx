import { useId } from 'react'
import { computeTotals } from '@/entities/invoice'
import { formatMoney } from '@/shared/lib'
import { Field, Input, Textarea } from '@/shared/ui'
import type { InvoiceForm } from '../model/use_invoice_form'
import { RateInput } from './rate_input'

type Props = {
  form: InvoiceForm
}

export function ServicesSection({ form }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4">
      <form.Field name="serviceDescription">
        {(field) => (
          <Field label="Description of services" htmlFor={`${id}-desc`}>
            <Textarea
              id={`${id}-desc`}
              rows={3}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </Field>
        )}
      </form.Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <form.Field name="work.hourlyRateCents">
          {(field) => (
            <Field label="Hourly rate" htmlFor={`${id}-rate`}>
              <RateInput id={`${id}-rate`} field={field} />
            </Field>
          )}
        </form.Field>
        <form.Field name="work.workingDays">
          {(field) => (
            <Field label="Working days" htmlFor={`${id}-days`}>
              <Input
                id={`${id}-days`}
                type="number"
                min={0}
                value={field.state.value ?? ''}
                onChange={(e) =>
                  field.handleChange(
                    e.target.value === ''
                      ? null
                      : Math.max(0, Math.trunc(Number(e.target.value))),
                  )
                }
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="work.hoursPerDay">
          {(field) => (
            <Field label="Hours per day" htmlFor={`${id}-hpd`}>
              <Input
                id={`${id}-hpd`}
                type="number"
                min={0}
                value={field.state.value ?? ''}
                onChange={(e) =>
                  field.handleChange(
                    e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                  )
                }
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
      </div>

      <form.Subscribe
        selector={(state) => ({
          work: state.values.work,
          currency: state.values.payment.currency,
        })}
      >
        {({ work, currency }) => {
          const totals = computeTotals(work)
          return (
            <div className="rounded-md border border-border bg-muted px-4 py-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total hours worked</span>
                <span className="font-medium text-ink">{totals.totalHours} hours</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">Total amount due</span>
                <span className="font-bold text-ink">
                  {formatMoney(totals.amountCents, currency)}
                </span>
              </div>
            </div>
          )
        }}
      </form.Subscribe>
    </div>
  )
}
