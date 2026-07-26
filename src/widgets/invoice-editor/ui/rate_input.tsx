import { useState } from 'react'
import type { AnyFieldApi } from '@tanstack/react-form'
import { parseRateToCents } from '@/shared/lib'
import { Input } from '@/shared/ui'

type Props = {
  id: string
  field: AnyFieldApi
}

function canonical(cents: number | null): string {
  return cents == null ? '' : String(cents / 100)
}

export function RateInput({ id, field }: Props) {
  const cents = field.state.value as number | null
  const [draft, setDraft] = useState<string | null>(null)

  // Keep the user's in-progress text (so "8." doesn't collapse to "8" mid-typing),
  // but fall back to the canonical value when it changes externally (e.g. autofill).
  const value = draft !== null && parseRateToCents(draft) === cents ? draft : canonical(cents)

  return (
    <Input
      id={id}
      inputMode="decimal"
      value={value}
      onChange={(e) => {
        setDraft(e.target.value)
        field.handleChange(parseRateToCents(e.target.value))
      }}
      onBlur={() => {
        setDraft(null)
        field.handleBlur()
      }}
    />
  )
}
