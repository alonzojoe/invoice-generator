import { useId } from 'react'
import type {
  BankIdentifierType,
  Invoice,
  PaymentDetails,
} from '@/entities/invoice'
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

type Props = {
  invoice: Invoice
  onChange: (patch: Partial<Invoice>) => void
}

const IDENTIFIER_TYPES: BankIdentifierType[] = ['SWIFT', 'IBAN', 'Other']

export function PaymentSection({ invoice, onChange }: Props) {
  const id = useId()
  const { payment } = invoice

  function patch(p: Partial<PaymentDetails>) {
    onChange({ payment: { ...payment, ...p } })
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Currency" htmlFor={`${id}-cur`}>
          <Select
            value={payment.currency}
            onValueChange={(v) => patch({ currency: v as Currency })}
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
        <Field label="Payment method" htmlFor={`${id}-method`}>
          <Input
            id={`${id}-method`}
            value={payment.method}
            onChange={(e) => patch({ method: e.target.value })}
            placeholder="GoTyme Bank"
          />
        </Field>
      </div>

      <Field label="Account holder" htmlFor={`${id}-holder`}>
        <Input
          id={`${id}-holder`}
          value={payment.accountHolder}
          onChange={(e) => patch({ accountHolder: e.target.value })}
          placeholder="JOENELL CANLAS ALONZO"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Bank name" htmlFor={`${id}-bank`}>
          <Input
            id={`${id}-bank`}
            value={payment.bankName}
            onChange={(e) => patch({ bankName: e.target.value })}
            placeholder="GoTyme Bank"
          />
        </Field>
        <Field label="Account number" htmlFor={`${id}-acct`}>
          <Input
            id={`${id}-acct`}
            value={payment.accountNumber}
            onChange={(e) => patch({ accountNumber: e.target.value })}
            placeholder="018469301119"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <Field label="Identifier type" htmlFor={`${id}-idtype`}>
          <Select
            value={payment.identifierType}
            onValueChange={(v) => patch({ identifierType: v as BankIdentifierType })}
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
        <Field label="Identifier (optional)" htmlFor={`${id}-idval`}>
          <Input
            id={`${id}-idval`}
            value={payment.identifierValue}
            onChange={(e) => patch({ identifierValue: e.target.value })}
            placeholder="GOTYPHM2XXX"
          />
        </Field>
      </div>

      <ImageDropField
        label="Bank logo or payment QR (optional)"
        value={payment.image}
        onChange={(image) => patch({ image })}
      />
    </div>
  )
}
