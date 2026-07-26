import type { Currency } from '@/shared/config'

export type Party = {
  /** Person's full name (From) or company name (To). */
  name: string
  /** Multi-line address; newlines are preserved when rendered. */
  address: string
}

export type BankIdentifierType = 'SWIFT' | 'IBAN' | 'Other'

export type WorkSummary = {
  /** Rate in minor units (cents); null when blank. */
  hourlyRateCents: number | null
  /** Whole working days; null when blank. */
  workingDays: number | null
  /** Hours worked per day; null when blank. */
  hoursPerDay: number | null
}

export type PaymentDetails = {
  currency: Currency
  method: string
  accountHolder: string
  bankName: string
  accountNumber: string
  identifierType: BankIdentifierType
  /** Optional; '' hides the identifier row. */
  identifierValue: string
  /** Data URL for a bank logo or payment QR; null when none. */
  image: string | null
}

export type Invoice = {
  invoiceNumber: string
  invoiceDate: string // ISO 'yyyy-mm-dd'; '' when blank
  billingStart: string
  billingEnd: string
  from: Party
  to: Party
  serviceDescription: string
  work: WorkSummary
  note: string
  noteLink: string // URL; '' when none
  payment: PaymentDetails
  closingMessage: string
  /** Data URL shown above the sign-off name; null when none. */
  signatureImage: string | null
  signOffName: string
}
