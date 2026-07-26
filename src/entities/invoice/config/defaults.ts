import { DEFAULT_CURRENCY } from '@/shared/config'
import type { Invoice } from '../model/types'

/** A fully blank invoice — every field empty (numbers null), currency defaults to USD. */
export function createEmptyInvoice(): Invoice {
  return {
    invoiceNumber: '',
    invoiceDate: '',
    billingStart: '',
    billingEnd: '',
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
