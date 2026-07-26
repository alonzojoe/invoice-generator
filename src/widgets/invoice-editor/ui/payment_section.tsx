import { useId } from 'react'
import type { BankIdentifierType } from '@/entities/invoice'
import { CURRENCIES, type Currency } from '@/shared/config'
import {
  Field,
  ImageDropField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui'
import type { InvoiceForm } from '../model/use_invoice_form'

type Props = {
  form: InvoiceForm
}

const IDENTIFIER_TYPES: BankIdentifierType[] = ['SWIFT', 'IBAN', 'Other']

export function PaymentSection({ form }: Props) {
  const id = useId()
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <form.Field name="payment.currency">
          {(field) => (
            <Field label="Currency" htmlFor={`${id}-cur`}>
              <Select
                value={field.state.value}
                onValueChange={(v) => field.handleChange(v as Currency)}
              >
                <SelectTrigger id={`${id}-cur`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        </form.Field>
        <form.Field name="payment.method">
          {(field) => (
            <Field label="Payment method" htmlFor={`${id}-method`}>
              <Input
                id={`${id}-method`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
      </div>

      <form.Field name="payment.accountHolder">
        {(field) => (
          <Field label="Account holder" htmlFor={`${id}-holder`}>
            <Input
              id={`${id}-holder`}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          </Field>
        )}
      </form.Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <form.Field name="payment.bankName">
          {(field) => (
            <Field label="Bank name" htmlFor={`${id}-bank`}>
              <Input
                id={`${id}-bank`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="payment.accountNumber">
          {(field) => (
            <Field label="Account number" htmlFor={`${id}-acct`}>
              <Input
                id={`${id}-acct`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <form.Field name="payment.identifierType">
          {(field) => (
            <Field label="Identifier type" htmlFor={`${id}-idtype`}>
              <Select
                value={field.state.value}
                onValueChange={(v) => field.handleChange(v as BankIdentifierType)}
              >
                <SelectTrigger id={`${id}-idtype`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {IDENTIFIER_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        </form.Field>
        <form.Field name="payment.identifierValue">
          {(field) => (
            <Field label="Identifier (optional)" htmlFor={`${id}-idval`}>
              <Input
                id={`${id}-idval`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </Field>
          )}
        </form.Field>
      </div>

      <form.Field name="payment.image">
        {(field) => (
          <ImageDropField
            label="Bank logo or payment QR (optional)"
            value={field.state.value}
            onChange={(image) => field.handleChange(image)}
          />
        )}
      </form.Field>
    </div>
  )
}
