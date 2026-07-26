import type { Currency } from '@/shared/config'

export type Party = {
  name: string
  address: string
}

export type BankIdentifierType = 'SWIFT' | 'IBAN' | 'Other'

export type WorkSummary = {
  hourlyRateCents: number | null // minor units (cents)
  workingDays: number | null
  hoursPerDay: number | null
}

export type PaymentDetails = {
  currency: Currency
  method: string
  accountHolder: string
  bankName: string
  accountNumber: string
  identifierType: BankIdentifierType
  identifierValue: string
  image: string | null // data URL: bank logo or QR
}

export type Invoice = {
  invoiceNumber: string
  invoiceDate: string // ISO yyyy-mm-dd
  billingStart: string
  billingEnd: string
  from: Party
  to: Party
  serviceDescription: string
  work: WorkSummary
  note: string
  noteLink: string
  payment: PaymentDetails
  closingMessage: string
  signatureImage: string | null // data URL
  signOffName: string
}
