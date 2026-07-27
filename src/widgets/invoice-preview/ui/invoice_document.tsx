import {
  computeTotals,
  deriveInvoiceHeading,
  type Invoice,
  type Party,
} from '@/entities/invoice'
import { formatBillingPeriod, formatDate, formatMoney } from '@/shared/lib'

type Props = {
  invoice: Invoice
}

export function InvoiceDocument({ invoice }: Props) {
  const title = deriveInvoiceHeading(invoice.billingStart)
  const { totalHours, amountCents } = computeTotals(invoice.work)
  const { currency } = invoice.payment
  const days = invoice.work.workingDays ?? 0
  const hoursPerDay = invoice.work.hoursPerDay ?? 0
  const rateCents = invoice.work.hourlyRateCents ?? 0

  return (
    <article className="flex w-[794px] min-h-[1123px] flex-col bg-surface font-sans text-ink">
      <header className="border-b border-border px-14 pb-4 pt-10">
        <h1 className="text-2xl font-bold uppercase tracking-tight">{title}</h1>
        <div className="mt-3 flex justify-between gap-6 text-sm">
          <HeaderMeta label="Invoice No" value={invoice.invoiceNumber} />
          <div className="space-y-2 text-right">
            <HeaderMeta
              label="Invoice Date"
              value={formatDate(invoice.invoiceDate)}
              align="right"
            />
            <HeaderMeta
              label="Billing Period"
              value={formatBillingPeriod(invoice.billingStart, invoice.billingEnd)}
              align="right"
            />
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-5 px-14 py-7">
        <section className="grid grid-cols-2 gap-8">
          <PartyBlock label="From" party={invoice.from} />
          <PartyBlock label="Bill To" party={invoice.to} />
        </section>

        <Section title="Description of Services">
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink/80">
            {invoice.serviceDescription}
          </p>
        </Section>

        <Section title="Work Summary">
          <dl className="grid max-w-lg grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <SummaryRow label="Hourly rate" value={formatMoney(rateCents, currency)} />
            <SummaryRow label="Working" value={`${days} days × ${hoursPerDay} hrs/day`} />
            <SummaryRow label="Total hours worked" value={`${totalHours} hours`} />
          </dl>
          <div className="mt-4 inline-flex items-baseline gap-3 rounded-lg bg-brand-soft px-4 py-3">
            <span className="text-sm font-medium text-ink/70">Total amount due</span>
            <span className="text-xl font-bold text-ink">
              {formatMoney(amountCents, currency)}
            </span>
          </div>
        </Section>

        {invoice.note ? (
          <p className="text-sm italic leading-relaxed text-muted-foreground">
            <span className="font-medium not-italic text-ink">Note: </span>
            {invoice.note}
            {invoice.noteLink ? (
              <>
                {' '}
                {/* No underline: html2canvas paints the rule at the true baseline but
                    the glyphs a few px lower, so it lands mid-word and reads as a
                    strikethrough. Colour and weight carry the link instead; the PDF
                    gets a real clickable annotation from the export. */}
                <a
                  href={invoice.noteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand"
                >
                  timesheet
                </a>
                .
              </>
            ) : null}
          </p>
        ) : null}

        <Section title="Payment Details">
          <div className="flex items-start gap-8">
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
                className="h-28 w-28 rounded-lg border border-border object-contain"
              />
            ) : null}
          </div>
        </Section>
      </div>

      <footer className="space-y-3 border-t border-border px-14 pb-10 pt-5">
        {invoice.closingMessage ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink/80">
            {invoice.closingMessage}
          </p>
        ) : null}
        <div>
          <p className="text-sm text-ink/70">Best regards,</p>
          <div className="relative mt-8 w-fit">
            {invoice.signOffName ? (
              <p className="font-semibold text-ink">{invoice.signOffName}</p>
            ) : null}
            {invoice.signatureImage ? (
              <img
                src={invoice.signatureImage}
                alt="Signature"
                className="pointer-events-none absolute -top-8 left-0 h-16 object-contain"
              />
            ) : null}
          </div>
        </div>
      </footer>
    </article>
  )
}

function HeaderMeta({
  label,
  value,
  align = 'left',
}: {
  label: string
  value: string
  align?: 'left' | 'right'
}) {
  return (
    <div className={align === 'right' ? 'text-right' : ''}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 font-medium text-ink">{value}</p>
    </div>
  )
}

function PartyBlock({ label, party }: { label: string; party: Party }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-semibold text-ink">{party.name}</p>
      <p className="whitespace-pre-line text-sm text-ink/70">{party.address}</p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      {/* The marker is a glyph rather than a box on purpose: html2canvas paints text a
          few px lower than the browser lays it out, so a box marker that is centred on
          screen drifts high in the exported PDF. A glyph sits on the heading's own
          baseline, so preview and export stay identical. */}
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink">
        <span aria-hidden="true" className="text-brand">
          ▌
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-ink/60">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </>
  )
}

function PayRow({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div className="flex gap-2">
      <dt className="text-ink/60">{label}:</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  )
}
