# Tasks: Invoice Editor

> Stage 3 of SDD — the ordered work list. Reads from `design.md`. Each task is
> small, independently verifiable, and checked off during `/implement`.

**Feature:** `001-invoice-editor`
**Design:** ./design.md

## Tasks
Order matters — later tasks may depend on earlier ones. Keep each task to a single
focused change that type-checks and lints on its own. **Auto-commit after each task**
(Conventional Commit, FSD-scoped, no trailer — see CLAUDE.md).

### Setup & tooling
- [x] **T1** — [Setup] Add deps: `html2canvas-pro`, `jspdf`, `@fontsource/poppins`; run
  `npx shadcn@latest init` (Tailwind v4 / React 19), pointing the components dir at
  `src/shared/ui` and the `@/` alias at `src/`. Confirm `npm run build` still passes.
- [x] **T2** — [Setup] Add shadcn primitives: `button input textarea label select card
  dialog separator` (`npx shadcn@latest add …`). Re-export each from `@/shared/ui`.
- [x] **T3** — [Setup] In `src/app/styles/index.css`, **merge** (don't overwrite shadcn's
  init output) the new `@theme` tokens: `--font-poppins`, `--color-bg`, `--color-surface`,
  `--color-border`, `--color-accent`, `--color-accent-soft`, `--color-danger`,
  `--color-danger-fg`. Import Poppins weights 400/500/600/700 in the app entry and set the
  page background to `bg-bg`.

### Shared logic & config
- [x] **T4** — [Logic] `src/shared/lib/money.ts`: `roundCents`, `parseRateToCents`
  (integer-string parse — no float drift), `formatMoney(cents, currency)` →
  `"$1,056.00 USD"`. Export from `@/shared/lib`. *(FR-11)*
- [x] **T5** — [Config] `src/shared/config/currencies.ts`: `CURRENCIES` = USD, EUR
  (`code`/`symbol`/`locale`) + `Currency` re-use. Barrel it. *(FR-13)*
- [x] **T6** — [Logic] `src/shared/lib/date.ts`: `formatDate`, `formatBillingPeriod`
  (graceful on blank ISO strings). Export from `@/shared/lib`. *(FR-3, FR-4)*
- [x] **T7** — [Logic] `src/shared/lib/image.ts`: `fileToDataUrl(file)` via `FileReader`
  with `image/*` + ~2 MB validation (rejects with a typed error). Barrel it. *(FR-17, FR-18)*

### Entity: invoice
- [x] **T8** — [Types] `src/entities/invoice/model/types.ts`: `Currency`, `Party`,
  `BankIdentifierType`, `WorkSummary`, `PaymentDetails`, `Invoice` (incl.
  `signatureImage`). *(data model)*
- [x] **T9** — [Logic] `src/entities/invoice/lib/computeTotals.ts`: `computeTotals(work)`
  → `{ totalHours, amountCents }`, null-coalescing to 0. *(FR-10)*
- [x] **T10** — [Logic] `src/entities/invoice/lib/deriveTitle.ts`: `deriveInvoiceTitle`
  ("June 2026 Invoice - Joenell Alonzo", from `billingStart` + sender name, degrades on
  blank) and `deriveExportFileName` (+ `.pdf`). *(FR-1, FR-23)*
- [x] **T11** — [Config] `src/entities/invoice/config/defaults.ts`:
  `createEmptyInvoice()` — all fields blank, `currency: 'USD'`, numeric fields `null`.
  Add `src/entities/invoice/index.ts` barrel exposing types + lib + defaults. *(FR-19)*

### Shared UI wrappers
- [x] **T12** — [Component] `src/shared/ui/field.tsx`: `Label` + control slot + optional
  error text, wiring `htmlFor`/`id` for a11y; accepts `className` (merged via `cn`). *(FR-21)*
- [x] **T13** — [Component] `src/shared/ui/image_drop_field.tsx`: labeled image picker →
  `fileToDataUrl` → `onChange(dataUrl)`, thumbnail preview + Clear button + inline
  `text-destructive` on invalid file. *(FR-17, FR-18)*

### Feature: export-pdf
- [x] **T14** — [Logic] `src/features/export-pdf/lib/export_invoice_pdf.ts`: await
  `document.fonts.ready`, `html2canvas-pro(node, { scale: 2, backgroundColor: '#fff' })`
  → `jsPDF` A4 → `doc.save(filename)`. Typed against `HTMLElement`. *(FR-23)*
- [x] **T15** — [Component] `src/features/export-pdf/ui/download_pdf_button.tsx`: props
  `{ targetRef, filename }`; runs the export with a busy state and error surfacing.
  Barrel the feature (`index.ts`). *(FR-23)*

### Widget: invoice-preview (the canonical render)
- [x] **T16** — [Component] `src/widgets/invoice-preview/ui/InvoiceDocument.tsx`: the
  fixed-size A4 "paper" in `font-poppins` rendering **all** sections — accent header band
  (title + No/date/period), FROM/BILL-TO columns, description, work-summary grid with the
  `bg-accent-soft` total-due chip, note with clickable link, payment details + framed
  logo/QR box, footer with signature + sign-off. Read-only; props: `{ invoice }`. Uses
  `computeTotals`, `deriveInvoiceTitle`, `formatMoney`, `formatDate`. *(FR-1, FR-5…18, FR-20, FR-24)*
- [x] **T17** — [Component] `src/widgets/invoice-preview/ui/PreviewDialog.tsx`: shadcn
  `Dialog` showing full-size `InvoiceDocument` behind a `ref` + `DownloadPdfButton`.
  Barrel the widget. *(FR-22, FR-23)*

### Widget: invoice-editor (form sections)
- [ ] **T18** — [Component] `MetaSection` — invoice number, invoice date, billing
  start/end (via `Field` + shadcn inputs). *(FR-2…4)*
- [ ] **T19** — [Component] `PartiesSection` — From (name + address) / To (company +
  address) with `Textarea` for addresses. *(FR-5, FR-6)*
- [ ] **T20** — [Component] `ServicesSection` — description `Textarea`; rate / working
  days / hours-per-day number inputs (`min={0}`, blank→null); shows live total hours +
  total amount due from `computeTotals` + `formatMoney`. *(FR-7…11)*
- [ ] **T21** — [Component] `NoteSection` — note `Textarea` + link URL input. *(FR-12)*
- [ ] **T22** — [Component] `PaymentSection` — currency `Select` (from `CURRENCIES`),
  method, account holder, bank name, account number; identifier-type `Select`
  (SWIFT/IBAN/Other) + value; `ImageDropField` for logo/QR. *(FR-13…17)*
- [ ] **T23** — [Component] `ClosingSection` — closing message `Textarea`,
  `ImageDropField` for signature, sign-off name. *(FR-18)*
- [ ] **T24** — [Wire-up] `InvoiceEditor` composes T18–T23 into scrollable sections;
  props `{ invoice, onChange }` with section-scoped immutable patches. Barrel the widget.

### Page & app wire-up
- [ ] **T25** — [Wire-up] `src/pages/invoice/ui/InvoicePage.tsx`: `useState<Invoice>`
  (`createEmptyInvoice`), two-column layout — `InvoiceEditor` left, CSS-scaled live
  `InvoiceDocument` right — plus a "Preview & Export" trigger opening `PreviewDialog`.
  Barrel the page. *(FR-20, FR-22)*
- [ ] **T26** — [Wire-up] `src/app/App.tsx`: replace the starter shell with `InvoicePage`
  (token colors only; drop raw slate/indigo utilities).

### Polish & verify
- [ ] **T27** — [Polish] a11y + edge-case pass: every input labeled & keyboard-reachable,
  note link `rel="noopener noreferrer"` target `_blank`, blank-on-load verified, partial
  input → totals `0` not `NaN`, invalid image rejected with visible message, addresses
  `whitespace-pre-line`, no hardcoded colors. *(FR-19, FR-21; Constitution a11y/color)*
- [ ] **T28** — [Verify] `npm run build` + `npm run lint` clean. Manually walk each spec
  acceptance criterion, incl.: rate $8 × 22d × 6h → total hours **132**, total
  **$1,056.00 USD**; title "June 2026 Invoice - Joenell Alonzo"; open preview matches;
  download saves **"June 2026 Invoice - Joenell Alonzo.pdf"** looking identical.

## Notes
- **Dependency order:** T1–T3 unblock everything (shadcn + tokens + fonts). Shared
  (T4–T7) → entity (T8–T11) → shared UI wrappers (T12–T13) → export feature (T14–T15) →
  `InvoiceDocument` (T16, needed by both preview and page) → editor sections (T18–T24) →
  page (T25) → app (T26). T17 needs T16 + T15.
- **Acceptance-criterion coverage:** FR-1→T10/T16; FR-2–4→T18; FR-5–6→T19; FR-7→T20;
  FR-8–11→T4/T9/T20; FR-12→T21/T16; FR-13→T5/T22; FR-14–16→T22; FR-17→T7/T13/T22;
  FR-18→T7/T13/T23/T16; FR-19→T11/T27; FR-20→T16/T25; FR-21→T12/T27; FR-22→T17/T25;
  FR-23→T10/T14/T15/T17; FR-24→T3/T16. Final verification in T28.
- Update this file's checkboxes as tasks finish; commit each per the auto-commit rule.
