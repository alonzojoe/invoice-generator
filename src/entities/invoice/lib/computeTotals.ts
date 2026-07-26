import { roundCents } from '@/shared/lib'
import type { WorkSummary } from '../model/types'

export type InvoiceTotals = {
  totalHours: number
  amountCents: number
}

/**
 * Derive total hours (days × hours/day) and the amount due (total hours × rate).
 * Blank inputs coalesce to 0, so partial input yields 0 rather than NaN.
 */
export function computeTotals(work: WorkSummary): InvoiceTotals {
  const days = work.workingDays ?? 0
  const hoursPerDay = work.hoursPerDay ?? 0
  const rateCents = work.hourlyRateCents ?? 0
  const totalHours = days * hoursPerDay
  const amountCents = roundCents(rateCents * totalHours)
  return { totalHours, amountCents }
}
