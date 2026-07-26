import {
  computeTotals,
  deriveInvoiceTitle,
  type Invoice,
  type Party,
} from '@/entities/invoice'
import { formatBillingPeriod, formatDate, formatMoney } from '@/shared/lib'

type Props = {
  invoice: Invoice
}

export function InvoiceDocument({ invoice }: Props) {
  const title = deriveInvoiceTitle(invoice.billingStart, invoice.from.name)
  const { totalHours, amountCents } = computeTotals(invoice.work)
  const { currency } = invoice.payment
  const days = invoice.work.workingDays ?? 0
  const hoursPerDay = invoice.work.hoursPerDay ?? 0
  const rateCents = invoice.work.hourlyRateCents ?? 0

  return (
    <article className="flex w-[794px] min-h-[1123px] flex-col bg-surface px-14 py-12 font-sans text-ink">
      <header>
        <h1 className="text-2xl font-bold uppercase tracking-tight">{title}</h1>
        <div className="mt-3 space-y-0.5 text-sm">
          <MetaRow label="Invoice No" value={invoice.invoiceNumber} />
          <MetaRow label="Invoice Date" value={formatDate(invoice.invoiceDate)} />
          <MetaRow
            label="Billing Period"
            value={formatBillingPeriod(invoice.billingStart, invoice.billingEnd)}
          />
        </div>
      </header>

      <Divider />

      <section className="grid grid-cols-2 gap-8">
        <PartyBlock label="From" party={invoice.from} />
        <PartyBlock label="To" party={invoice.to} />
      </section>

      <Divider />

      <Section title="Description of Services">
        <p className="whitespace-pre-line text-sm leading-relaxed">
          {invoice.serviceDescription}
        </p>
      </Section>

      <Section title="Work Summary">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>
            Hourly rate: <strong>{formatMoney(rateCents, currency)}</strong>
          </li>
          <li>
            Total working days:{' '}
            <strong>
              {days} days, {hoursPerDay} hours per day
            </strong>
          </li>
          <li>
            Total hours worked: <strong>{totalHours} hours</strong>
          </li>
          <li>
            Total amount due: <strong>{formatMoney(amountCents, currency)}</strong>
          </li>
        </ul>
      </Section>

      {invoice.note ? (
        <p className="mt-6 text-sm italic leading-relaxed text-muted-foreground">
          <span className="font-semibold not-italic text-ink">Note: </span>
          {invoice.note}
          {invoice.noteLink ? (
            <>
              {' '}
              <a
                href={invoice.noteLink}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Link
              </a>
            </>
          ) : null}
        </p>
      ) : null}

      <Section title="Payment Details">
        <div className="grid grid-cols-[1fr_auto] items-start gap-8">
          <dl className="space-y-1 text-sm">
            <PayRow label="Currency" value={currency} />
            <PayRow label="Payment method" value={invoice.payment.method} />
            <PayRow label="Account holder" value={invoice.payment.accountHolder} />
            <PayRow label="Bank" value={invoice.payment.bankName} />
            <PayRow label="Account number" value={invoice.payment.accountNumber} />
            {invoice.payment.identifierValue ? (
              <PayRow
                label={invoice.payment.identifierType}
                value={invoice.payment.identifierValue}
              />
            ) : null}
          </dl>
          {invoice.payment.image ? (
            <img
              src={invoice.payment.image}
              alt="Payment"
              className="h-32 w-32 object-contain"
            />
          ) : null}
        </div>
      </Section>

      <div className="flex-1" />

      <Divider />

      <footer className="space-y-4">
        {invoice.closingMessage ? (
          <p className="whitespace-pre-line text-sm leading-relaxed">
            {invoice.closingMessage}
          </p>
        ) : null}
        <div>
          <p className="text-sm">Best regards,</p>
          {invoice.signatureImage ? (
            <img
              src={invoice.signatureImage}
              alt="Signature"
              className="my-1 h-16 object-contain"
            />
          ) : null}
          {invoice.signOffName ? (
            <p className="font-semibold">{invoice.signOffName}</p>
          ) : null}
        </div>
      </footer>
    </article>
  )
}

function Divider() {
  return <hr className="my-6 border-border" />
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <p>
      <span className="font-semibold">{label}:</span>{' '}
      <span>{value}</span>
    </p>
  )
}

function PartyBlock({ label, party }: { label: string; party: Party }) {
  return (
    <div className="text-sm">
      <p className="font-semibold">{label}:</p>
      <p className="mt-0.5">{party.name}</p>
      <p className="whitespace-pre-line text-muted-foreground">{party.address}</p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-base font-bold">{title}</h2>
      {children}
    </section>
  )
}

function PayRow({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div className="flex gap-2">
      <dt>{label}:</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}
