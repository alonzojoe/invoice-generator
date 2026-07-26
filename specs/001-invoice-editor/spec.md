# Spec: Invoice Editor

> Stage 1 of SDD — the **WHAT & WHY**. No technology, no implementation details.
> Describe user-facing behavior only. Mark unknowns with `[NEEDS CLARIFICATION: …]`.

**Feature:** `001-invoice-editor`
**Status:** Approved
**Created:** 2026-07-26

## Summary
Let a user fill in all the parts of a freelance-style invoice — header/meta,
sender and recipient details, a single description of services, a work summary that
computes the amount due from days/hours/rate, a note with a clickable link, and
payment details (currency, method, bank transfer, and an optional bank logo/QR
image) — and see the finished invoice laid out as it will appear. This is the core
authoring surface the whole app is built around.

## User Stories
- As a freelancer, I want to enter my invoice number, date, and billing period so
  the client can identify and file the invoice.
- As a freelancer, I want to enter my own name and address (From) and the client's
  company name and address (To) so both parties are clearly identified.
- As a freelancer, I want to describe the services I rendered so the client
  understands what they are paying for.
- As a freelancer, I want to enter my rate, working days, and hours per day so the
  total hours and total amount due are calculated for me.
- As a freelancer, I want to add a note with a clickable link to a supporting
  document (e.g. a timesheet) so the client can verify the breakdown.
- As a freelancer, I want to pick a currency and enter my payment and bank-transfer
  details — including choosing a bank identifier type (SWIFT/IBAN/other) and adding
  a bank logo or QR image — so the client knows exactly how to pay me.
- As a freelancer, I want to add a closing message, an optional signature image, and
  sign off so the invoice reads professionally.
- As a freelancer, I want to see the invoice rendered as I fill it in so I can
  confirm it looks correct before sending.
- As a freelancer, I want to preview the final invoice exactly as it will look and then
  download it as a PDF, so I can send a polished file to my client.

## Functional Requirements
Numbered, testable statements of what the system must do.

### Invoice header / metadata
- **FR-1:** The system shall display an invoice title derived as
  `"{Billing month} {year} Invoice - {sender full name}"` (e.g.
  "June 2026 Invoice - Joenell Alonzo"). This same title, with a `.pdf` extension
  appended (e.g. "June 2026 Invoice - Joenell Alonzo.pdf"), is the file name used when
  the invoice is exported (see FR-23). The month/year come from the billing period
  start.
- **FR-2:** The system shall let the user enter an invoice number (e.g. "INV-007").
- **FR-3:** The system shall let the user enter an invoice date.
- **FR-4:** The system shall let the user enter a billing period as a start date and
  an end date (e.g. June 1 – 30, 2026).

### Parties (From / To)
- **FR-5:** The system shall let the user enter the sender's ("From") full name and
  address.
- **FR-6:** The system shall let the user enter the recipient's ("To") company name
  and address.

### Description of services
- **FR-7:** The system shall let the user enter a single free-text description of the
  services rendered. (No multi-row services table.)

### Work summary & total
- **FR-8:** The system shall let the user enter an hourly rate (e.g. $8.00).
- **FR-9:** The system shall let the user enter the number of total working days
  (whole days only — e.g. 22) and the number of hours worked per day (e.g. 6).
  Working days and hours-per-day are separate inputs.
- **FR-10:** The system shall compute and display **total hours worked** as
  `working days × hours per day` (e.g. 22 × 6 = 132) and the **total amount due** as
  `total hours × hourly rate` (e.g. 132 × $8.00 = $1,056.00). These are derived, not
  entered.
- **FR-11:** All monetary values shall be displayed with the selected currency and
  formatted consistently (e.g. "$1,056.00 USD"). Money calculations must be exact —
  no rounding errors in the displayed total.

### Note
- **FR-12:** The system shall let the user enter a note (e.g. referring to an
  attached timesheet), optionally including a link that renders as a clickable
  hyperlink in the invoice.

### Payment details
- **FR-13:** The system shall let the user select the payment currency from a
  dropdown of supported currencies: **USD** and **EUR**.
- **FR-14:** The system shall let the user enter a payment method (e.g. "GoTyme Bank").
- **FR-15:** The system shall let the user enter bank-transfer details: account
  holder, bank name, and account number.
- **FR-16:** The system shall let the user choose a bank identifier **type**
  (SWIFT, IBAN, or Other) and enter its value. This identifier is optional (may be
  left blank).
- **FR-17:** The system shall let the user optionally upload a **single** image to
  accompany the payment details — either a payment QR code or a bank logo — which is
  shown in the rendered invoice.

### Closing
- **FR-18:** The system shall let the user enter a closing message and a sign-off
  name, and optionally upload a **signature image** shown above the sign-off name.

### Behavior & rendering
- **FR-19:** All input fields shall start **blank** (no pre-filled sample data).
- **FR-20:** The system shall render the entered data as a formatted invoice that
  updates to reflect the user's input. The note link (FR-12) is clickable in this
  on-screen rendering.
- **FR-21:** Every input control shall be labeled and keyboard-operable.

### Preview & export
- **FR-22:** The system shall let the user open a **full preview** of the invoice
  showing exactly how the exported document will look (page-accurate), before exporting.
- **FR-23:** From the preview, the system shall let the user **download the invoice as a
  PDF** file named per FR-1 (e.g. "June 2026 Invoice - Joenell Alonzo.pdf"). The PDF is
  a visual snapshot of the rendered invoice; its appearance matches the preview exactly.
- **FR-24:** The invoice shall present a polished, professional visual design (clear
  typographic hierarchy, consistent spacing, and branded accents) suitable for sending
  to a client.

## Acceptance Criteria
Concrete, checkable conditions. Each maps to one or more requirements.

- [ ] Given a sender name "Joenell Alonzo" and a billing period in June 2026, then
      the invoice title reads "June 2026 Invoice - Joenell Alonzo" (export file name
      "June 2026 Invoice - Joenell Alonzo.pdf"). *(FR-1)*
- [ ] Given the editor, when the user enters invoice number "INV-007", an invoice
      date, and a billing period, then those values appear in the rendered header.
      *(FR-2…FR-4)*
- [ ] Given the editor, when the user enters a From name/address and a To company
      name/address, then both parties appear in the rendered invoice. *(FR-5, FR-6)*
- [ ] Given the editor, when the user enters a single description of services, then
      it appears in the rendered invoice. *(FR-7)*
- [ ] Given hourly rate $8.00, 22 working days, and 6 hours per day, then total hours
      shows 132 and total amount due shows "$1,056.00 USD". *(FR-8…FR-11)*
- [ ] Given a computed total, when the user changes days, hours-per-day, or rate,
      then total hours and total amount due update accordingly. *(FR-10)*
- [ ] Given the editor, when the user enters a note with a link, then the note and a
      clickable hyperlink appear in the rendered invoice. *(FR-12)*
- [ ] Given the editor, when the user selects a currency from the dropdown, then all
      monetary values render in that currency. *(FR-11, FR-13)*
- [ ] Given the editor, when the user enters payment method, account holder, bank
      name, and account number, then all appear in the rendered invoice. *(FR-14, FR-15)*
- [ ] Given the editor, when the user selects identifier type "SWIFT" and enters a
      value, then it is labeled "SWIFT" in the invoice; when left blank, no identifier
      row appears. *(FR-16)*
- [ ] Given the editor, when the user uploads a bank logo or QR image, then that image
      appears with the payment details in the rendered invoice. *(FR-17)*
- [ ] Given the editor, when the user enters a closing message and sign-off (and
      optionally uploads a signature image), then they appear at the bottom of the
      rendered invoice, signature above the sign-off name. *(FR-18)*
- [ ] On first load, every input is empty. *(FR-19)*
- [ ] Every input has an associated visible label and can be reached and edited using
      only the keyboard. *(FR-21)*
- [ ] Given a filled invoice, when the user opens the preview, then it shows a
      page-accurate rendering matching what will be exported. *(FR-22)*
- [ ] Given the preview, when the user clicks download, then a PDF file named
      "June 2026 Invoice - Joenell Alonzo.pdf" is saved and visually matches the
      preview. *(FR-23)*
- [ ] The rendered invoice uses a consistent typographic hierarchy and branded styling
      (not the browser default look). *(FR-24)*

## Out of Scope
- Selectable/searchable text or clickable links **inside the exported PDF** — the PDF
  is a visual snapshot (the note link is clickable only in the on-screen preview).
- Saving, loading, or managing multiple invoices / history / persistence.
- Sending the invoice by email or any network delivery.
- Tax, discounts, or currency conversion between currencies.
- Fractional/partial working days (working days are whole days only).
- Authentication or multi-user accounts.

## Open Questions
_All resolved:_
- Payment image (FR-17) is a **single** optional slot — either a QR code or a bank logo.
- Currency dropdown offers **USD** and **EUR** (FR-13).
- Title month/year (FR-1) comes from the **billing period start**; format is
  `"{Month} {Year} Invoice - {full name}"`.
