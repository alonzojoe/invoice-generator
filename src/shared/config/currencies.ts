export type Currency = 'USD' | 'EUR'

export type CurrencyMeta = {
  code: Currency
  symbol: string
  locale: string
}

export const CURRENCIES: readonly CurrencyMeta[] = [
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'EUR', symbol: '€', locale: 'en-IE' },
] as const

export const DEFAULT_CURRENCY: Currency = 'USD'
