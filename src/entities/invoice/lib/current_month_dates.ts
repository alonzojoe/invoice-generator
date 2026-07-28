import { endOfMonth, startOfMonth, toISODate } from '@/shared/lib'
import type { Invoice } from '../model/types'

export type InvoiceDates = Pick<Invoice, 'invoiceDate' | 'billingStart' | 'billingEnd'>

// Invoice dated the last day of the month; billing period spans the whole month.
export function currentMonthDates(today: Date = new Date()): InvoiceDates {
  return {
    invoiceDate: toISODate(endOfMonth(today)),
    billingStart: toISODate(startOfMonth(today)),
    billingEnd: toISODate(endOfMonth(today)),
  }
}
