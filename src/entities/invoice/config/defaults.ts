import { DEFAULT_CURRENCY } from '@/shared/config'
import type { Invoice } from '../model/types'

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

export function createSampleInvoice(): Invoice {
  return {
    invoiceNumber: 'INV-007',
    invoiceDate: '2026-06-30',
    billingStart: '2026-06-01',
    billingEnd: '2026-06-30',
    from: {
      name: 'Joenell C. Alonzo',
      address: 'San Vicente, Santo Tomas, Pampanga\nPhilippines 2020',
    },
    to: {
      name: 'PROMEET',
      address: '24-26 Arcadia Avenue, Fin009,\nLondon, United Kingdom, N3 2JU',
    },
    serviceDescription:
      'Frontend developer work rendered for client Agwanet based on the approved schedule and submitted timesheet.',
    work: { hourlyRateCents: 800, workingDays: 22, hoursPerDay: 6 },
    note: 'Full daily breakdown is available in the attached',
    noteLink: 'https://example.com/timesheet',
    payment: {
      currency: 'USD',
      method: 'GoTyme Bank',
      accountHolder: 'JOENELL CANLAS ALONZO',
      bankName: 'GoTyme Bank',
      accountNumber: '018469301119',
      identifierType: 'SWIFT',
      identifierValue: 'GOTYPHM2XXX',
      image: null,
    },
    closingMessage:
      'Thank you for the opportunity to work with your team.\nPlease let me know if you need any clarification or additional details.',
    signatureImage: null,
    signOffName: 'Joenell C. Alonzo',
  }
}
