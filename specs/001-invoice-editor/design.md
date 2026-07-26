# Design: Invoice Editor

> Stage 2 of SDD — the **HOW**. Reads from `spec.md`. This is where technology,
> architecture, and trade-offs live. Must satisfy every requirement in the spec and
> comply with the constitution.

**Feature:** `001-invoice-editor`
**Spec:** ./spec.md

## Approach
A single-screen **editor + live preview + PDF export**. Left column: a form built from
**shadcn/ui** primitives. Right column: a live, scaled render of the invoice document.
A **"Preview & Export"** action opens a page-accurate dialog from which the user
downloads a **PDF snapshot** of that exact render.

The whole invoice is held as **one immutable `Invoice` object** in page-level state.
Section components receive a slice + an `onChange`; the preview is a pure function of
the same object, so editor and preview never drift. Totals, the invoice title, and the
export filename are **derived during render** — never stored.

Money math is done in **integer minor units (cents)** through one currency utility
(constitution §3). Uploaded images (payment logo/QR, signature) are read entirely in the
browser to **data URLs** — no network (constitution §2). The PDF is produced client-side
by rasterizing the invoice DOM node (**html2canvas-pro**) into a **jsPDF** A4 document
and saving it with the derived filename. Typography uses **self-hosted Poppins**
(`@fontsource/poppins`) so it renders offline and is captured faithfully in the snapshot.

## New Dependencies
All run client-side; none phone home.

| Package | Why | Notes |
| ------- | --- | ----- |
| **shadcn/ui** components | Base UI primitives (FR-21, FR-24) | Installed via `npx shadcn@latest init`; components are **copied into `src/shared/ui`** (we own the code — closer to composition than a runtime lib). Pulls in `class-variance-authority`, `lucide-react`, `tw-animate-css`, and per-component `@radix-ui/*`. |
| **@fontsource/poppins** | Self-hosted Poppins weights 400/500/600/700 | Imported in the app entry; no Google Fonts CDN call (privacy-first). |
| **html2canvas-pro** | DOM → canvas for the PDF snapshot | Use the **`-pro`** fork: Tailwind v4 emits `oklch()` colors that classic `html2canvas` cannot parse. |
| **jspdf** | canvas → downloadable A4 PDF (FR-23) | `save(filename)` triggers the download with the exact name. |

> **shadcn + Tailwind v4 + React 19:** `init` writes shadcn's design tokens and
> `@custom-variant dark` into `src/app/styles/index.css`. These must be **merged with**
> the existing `@theme` block (below), not replace it. `components.json` sets the
> `@/` alias and points the UI dir at `src/shared/ui`.

## Data Model
Owned by the `invoice` entity (one aggregate; `Party`/`WorkSummary`/`PaymentDetails`
nested to avoid sideways entity imports).

```ts
// entities/invoice/model/types.ts
export type Currency = 'USD' | 'EUR'

export type Party = {
  name: string          // person's full name (From) or company name (To)
  address: string       // multi-line; newlines preserved in the preview
}

export type BankIdentifierType = 'SWIFT' | 'IBAN' | 'Other'

export type WorkSummary = {
  hourlyRateCents: number | null  // rate in minor units; null = blank
  workingDays: number | null      // whole days only; null = blank
  hoursPerDay: number | null      // hours per day; null = blank
}

export type PaymentDetails = {
  currency: Currency              // defaults to 'USD' (a dropdown needs a value)
  method: string                  // e.g. "GoTyme Bank"
  accountHolder: string
  bankName: string
  accountNumber: string
  identifierType: BankIdentifierType
  identifierValue: string         // optional; '' hides the row
  image: string | null            // data URL for QR or logo; null = none
}

export type Invoice = {
  invoiceNumber: string
  invoiceDate: string             // ISO 'yyyy-mm-dd'; '' = blank
  billingStart: string
  billingEnd: string
  from: Party
  to: Party
  serviceDescription: string
  work: WorkSummary
  note: string
  noteLink: string                // URL; '' = no link
  payment: PaymentDetails
  closingMessage: string
  signatureImage: string | null   // data URL shown above the sign-off (FR-18); null = none
  signOffName: string
}
```

```ts
// entities/invoice/lib — derived values (never stored)
export type InvoiceTotals = { totalHours: number; amountCents: number }
export function computeTotals(work: WorkSummary): InvoiceTotals
// totalHours = (workingDays ?? 0) * (hoursPerDay ?? 0)
// amountCents = roundCents((hourlyRateCents ?? 0) * totalHours)

export function deriveInvoiceTitle(billingStart: string, senderName: string): string
// "June 2026 Invoice - Joenell Alonzo" (month/year from billingStart; degrades if blank)
export function deriveExportFileName(billingStart: string, senderName: string): string
// deriveInvoiceTitle(...) + '.pdf'
```

```ts
// shared/lib/money.ts — the single money utility
export function roundCents(n: number): number                   // one rounding rule (Math.round)
export function parseRateToCents(input: string): number | null  // "8.00" -> 800, no float drift
export function formatMoney(cents: number, currency: Currency): string  // "$1,056.00 USD"

// shared/config/currencies.ts
export const CURRENCIES = [
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'EUR', symbol: '€', locale: 'en-IE' },
] as const
```

## Slices & Components (FSD)
Import direction respected: `app → pages → widgets → features → entities → shared`.

| Component/Module | Layer/Slice | Responsibility |
| ---------------- | ----------- | -------------- |
| domain types | `src/entities/invoice/model/types.ts` | Invoice aggregate |
| `computeTotals` | `src/entities/invoice/lib/computeTotals.ts` | Derive total hours + amount |
| `deriveInvoiceTitle`, `deriveExportFileName` | `src/entities/invoice/lib/deriveTitle.ts` | Title / filename (FR-1, FR-23) |
| `createEmptyInvoice` | `src/entities/invoice/config/defaults.ts` | Blank invoice factory (FR-19) |
| entity barrel | `src/entities/invoice/index.ts` | Public API |
| `formatMoney`, `parseRateToCents`, `roundCents` | `src/shared/lib/money.ts` | Single money util (FR-11) |
| `formatDate`, `formatBillingPeriod` | `src/shared/lib/date.ts` | Date/period formatting |
| `fileToDataUrl` | `src/shared/lib/image.ts` | `FileReader` wrapper + type/size validation |
| `CURRENCIES` | `src/shared/config/currencies.ts` | Supported currencies (FR-13) |
| shadcn primitives: `Button`, `Input`, `Textarea`, `Label`, `Select`, `Card`, `Dialog`, `Separator` | `src/shared/ui/*` | Owned base components (FR-21, FR-24) |
| `Field` | `src/shared/ui/Field.tsx` | Thin wrapper: `Label` + control + error text (a11y) |
| `ImageDropField` | `src/shared/ui/ImageDropField.tsx` | Generic labeled image picker → data URL + preview + clear |
| `exportInvoicePdf` | `src/features/export-pdf/lib/exportInvoicePdf.ts` | html2canvas-pro → jsPDF A4 → `save(filename)` (FR-23) |
| `DownloadPdfButton` | `src/features/export-pdf/ui/DownloadPdfButton.tsx` | Takes a target ref + filename; runs export, shows busy state |
| `MetaSection`,`PartiesSection`,`ServicesSection`,`NoteSection`,`PaymentSection`,`ClosingSection` | `src/widgets/invoice-editor/ui/*` | Form sections (FR-2…18) |
| `InvoiceEditor` | `src/widgets/invoice-editor/ui/InvoiceEditor.tsx` | Composes the sections |
| `InvoiceDocument` | `src/widgets/invoice-preview/ui/InvoiceDocument.tsx` | The canonical A4 "paper" render — the single node used for live preview **and** as the export source (FR-1, FR-20, FR-24) |
| `PreviewDialog` | `src/widgets/invoice-preview/ui/PreviewDialog.tsx` | `Dialog` showing `InvoiceDocument` full-size + `DownloadPdfButton` (FR-22) |
| `InvoicePage` | `src/pages/invoice/ui/InvoicePage.tsx` | Owns state; editor + scaled live preview + Preview&Export trigger |
| `App` | `src/app/App.tsx` | Mounts `InvoicePage`; imports Poppins |

Each slice exposes an `index.ts` barrel; imports use the `@/` alias.
Note the import direction: `export-pdf` (feature) exposes only logic + a ref-driven
button and imports **shared only**; `PreviewDialog` (widget) is what composes the
`InvoiceDocument` widget with that feature button.

## State & Data Flow
- **Single source of truth:** `InvoicePage` holds `useState<Invoice>(createEmptyInvoice())`.
- **Updates:** page passes `invoice` + section-scoped `onChange` handlers that apply
  immutable patches (`setInvoice(inv => ({ ...inv, work: { ...inv.work, ...patch } }))`).
  Sections are fully controlled; they hold no invoice state.
- **Derived, never stored:** `computeTotals(invoice.work)`,
  `deriveInvoiceTitle(...)`, `deriveExportFileName(...)` computed in render.
- **One render, two uses:** `InvoiceDocument` is rendered inline (CSS-scaled to fit the
  right column) and again at full A4 size inside `PreviewDialog`. Export snapshots the
  dialog's full-size node via a `ref`, so the file matches the preview 1:1 (FR-22/23).
- **Images:** `ImageDropField` converts a `File` to a data URL via `fileToDataUrl` and
  calls `onChange`; strings live on `payment.image` / `signatureImage`. Clear → `null`.
- **Number inputs:** empty → `null` (blank on load, FR-19); `min={0}` guards.

## Export flow (FR-22 / FR-23)
1. User clicks **Preview & Export** → `PreviewDialog` opens with the full-size
   `InvoiceDocument` (A4 = 794×1123px @96dpi) behind a `ref`.
2. **Download PDF** → `exportInvoicePdf(node, deriveExportFileName(...))`:
   `html2canvas-pro(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true })`
   → `new jsPDF({ unit: 'px', format: 'a4' })` → add the image scaled to the page →
   `doc.save(filename)`.
3. Busy state on the button while rendering; errors surface inline.

## Key Decisions
- **Decision:** Adopt **shadcn/ui** (copied into `src/shared/ui`) as the primitive
  layer. — **Rationale:** user-requested; accessible Radix behavior + Tailwind styling
  we **own** (not a black-box runtime lib), so it still reads as composition. —
  **Alternatives:** hand-rolled primitives (previous plan; rejected per new direction);
  MUI/Chakra (rejected — heavy runtime, less control). **⚠ Deviates from CLAUDE.md
  "No component library is used" — see Constitution Check; CLAUDE.md needs updating.**
- **Decision:** **Snapshot** PDF via html2canvas-pro + jsPDF. — **Rationale:** one-click
  download with the exact filename and pixel-perfect fidelity to the Poppins/shadcn
  design (user's chosen option). — **Trade-off:** PDF text is rasterized (not
  selectable; the note link isn't clickable inside the PDF) — accepted and recorded in
  the spec's Out of Scope. — **Alternatives:** react-to-print, @react-pdf/renderer
  (rejected per the user's decision).
- **Decision:** **html2canvas-pro**, not classic. — **Rationale:** Tailwind v4 emits
  `oklch()`; classic html2canvas throws on it. Non-obvious but critical.
- **Decision:** **Self-hosted Poppins** via `@fontsource/poppins`. — **Rationale:**
  privacy-first (no CDN) and guarantees the font is present when html2canvas rasterizes.
- **Decision:** One `InvoiceDocument` node reused for live preview and export. —
  **Rationale:** guarantees "preview == exported file" (FR-22/23) with no duplicate
  layout. — **Alternatives:** separate export-only template (rejected — drift risk).
- **Decision:** Integer-cents money + nullable numeric fields. — **Rationale:** exact
  totals (constitution §3) and truly blank inputs on load (FR-19). *(unchanged)*

### Typography & `@theme` tokens (in `src/app/styles/index.css`)
Poppins imported in the app entry (`import '@fontsource/poppins/400.css'` … `700.css`).
Add a font token + invoice color tokens; the invoice document root uses `font-poppins`.
Existing `--color-brand`, `--color-brand-fg`, `--color-ink`, `--color-muted` stay.

```css
--font-poppins: 'Poppins', ui-sans-serif, system-ui, sans-serif; /* -> font-poppins */

--color-bg: #f1f5f9;         /* app background            -> bg-bg */
--color-surface: #ffffff;    /* cards & invoice paper      -> bg-surface */
--color-border: #e2e8f0;     /* hairlines, input borders   -> border-border */
--color-accent: #4f46e5;     /* header band / section rules-> bg-accent, text-accent */
--color-accent-soft: #eef2ff;/* highlight chips (total due)-> bg-accent-soft */
--color-danger: #dc2626;     /* remove / validation        -> text-danger */
--color-danger-fg: #ffffff;
```
All feature UI uses token utilities only — **no arbitrary color values** in components.
shadcn's own tokens (added by `init`) live alongside these in the same file.

### Improved invoice layout (FR-24) — how it beats the sample
The sample is unstyled body text with a bare logo block. `InvoiceDocument` restructures
it on A4 Poppins:
- **Header band** (`bg-accent` / `text-brand-fg`): large invoice title left; invoice
  No / date / billing period in a neat right-aligned stack.
- **From / To**: two columns with uppercase muted labels ("FROM" / "BILL TO"), bold name,
  `whitespace-pre-line` address.
- **Section headings** with a short `bg-accent` rule for hierarchy.
- **Work Summary**: tidy label/value grid; **Total amount due** in an `bg-accent-soft`
  chip with bold `text-accent` — the visual anchor.
- **Note**: muted italic with an inline clickable link (on-screen).
- **Payment Details**: two columns — details left; uploaded logo/QR framed in a
  `border-border` box right (mirrors the sample's GoTyme placement, but contained).
- **Footer**: closing message, optional **signature image**, then bold sign-off name.

## Constitution Check
- [x] **Client-side / privacy-first** — no network: images → data URLs, Poppins
  self-hosted, PDF generated in-browser (html2canvas-pro + jsPDF).
- [x] **Correct money math (single currency util)** — integer cents, one `roundCents`
  rule, all formatting via `formatMoney`.
- [⚠] **Composition over configuration** — met in spirit (small composed primitives),
  **but CLAUDE.md's literal "No component library is used" is superseded** by the
  user's request to use shadcn. shadcn components are copied into `src/shared/ui` (owned
  code, not a runtime framework). **Action: update CLAUDE.md Tech Stack + the styling
  note to record shadcn/ui as the primitive layer.** Flagged, not silently ignored.
- [x] **Accessible by default** — shadcn/Radix primitives are keyboard + SR friendly;
  every control labeled via `Field`; note link `rel="noopener noreferrer"`.
- [x] **Type-safe (no `any`)** — explicit types, `Currency`/`BankIdentifierType` unions,
  nullable numbers modeled; export lib typed against `HTMLElement`.
- [x] **Simple state** — one `useState<Invoice>`; totals/title/filename derived; no
  global store. (New deps are UI/util libs, not state libs.)

## Risks / Edge Cases
- **CLAUDE.md conflict:** the "no component library" rule must be updated to permit
  shadcn before/with `/implement` (a task will cover this).
- **oklch → html2canvas:** must use `html2canvas-pro`; verify the snapshot renders
  Tailwind v4 colors correctly on first spike.
- **Font not ready at capture:** ensure Poppins is loaded (`document.fonts.ready`)
  before rasterizing, or the PDF falls back to a system font.
- **A4 fidelity:** `InvoiceDocument` uses fixed px A4 dimensions so the snapshot maps
  cleanly onto the jsPDF page; content longer than one page needs multi-page handling
  (v1: single-page invoice; note if content overflows).
- **Partial input:** blank rate/days/hours → totals compute as `0`, not `NaN`.
- **Rate precision:** integer-string parse, not `parseFloat * 100`.
- **Image validation:** `image/*` only, ~2 MB cap, inline `text-danger` on reject.
- **Currency default:** dropdown defaults to `USD` (a select can't be truly blank) —
  documented exception to "blank on load."
- **Note link safety:** `<a target="_blank" rel="noopener noreferrer">`, shown only when
  `noteLink` is non-empty.
- **shadcn init side-effects:** `init` edits `index.css`/`components.json`; merge with the
  existing `@theme` block rather than overwriting brand tokens.
```
