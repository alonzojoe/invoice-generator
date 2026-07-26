import { CURRENCIES, DEFAULT_CURRENCY, type Currency } from '@/shared/config'

export function roundCents(n: number): number {
  return Math.round(n)
}

// Parses on the digit strings (not `* 100`) so there's no float drift; null when blank.
export function parseRateToCents(input: string): number | null {
  const cleaned = input.replace(/[^0-9.]/g, '')
  if (cleaned === '' || cleaned === '.') return null
  const [whole, frac = ''] = cleaned.split('.')
  const cents = Number(whole || '0') * 100 + Number((frac + '00').slice(0, 2))
  return Number.isFinite(cents) ? cents : null
}

// formatMoney(105600, 'USD') -> "$1,056.00 USD"
export function formatMoney(cents: number, currency: Currency): string {
  const meta = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0]
  const formatted = new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100)
  return `${formatted} ${meta.code}`
}

export { DEFAULT_CURRENCY }
