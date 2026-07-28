import { DEFAULT_CURRENCY } from '@/shared/config'
import type { Invoice } from '../model/types'
import { currentMonthDates } from '../lib/current_month_dates'

export function createEmptyInvoice(): Invoice {
  return {
    invoiceNumber: '',
    ...currentMonthDates(),
    from: { name: '', address: '' },
    to: { name: '', address: '' },
    serviceDescription: '',
    work: { hourlyRateCents: null, workingDays: null, hoursPerDay: null },
    note: '',
    noteLink: '',
    payment: {
      currency: DEFAULT_CURRENCY,
      method: '',
      accountHolder: '',
      bankName: '',
      accountNumber: '',
      identifierType: 'SWIFT',
      identifierValue: '',
      image: null,
    },
    closingMessage: '',
    signatureImage: null,
    signOffName: '',
  }
}
