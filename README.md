# Invoicely DEV — Invoice Generator

A fast, **client-side invoice generator**. Fill in your details, watch a live A4
preview update as you type, and export a pixel-accurate PDF — all in the browser.
Nothing is uploaded; your data never leaves your device.

Built with **React 19 + TypeScript + Tailwind CSS v4**, following
[Feature-Sliced Design](https://feature-sliced.design) and a spec-driven workflow.

## Screenshots

### Desktop

![Desktop view of the invoice editor with live preview](docs/screenshot-desktop.png)

### Mobile

<img src="docs/screenshot-mobile.png" alt="Mobile view of the invoice editor" width="320" />

## Features

- **Live A4 preview** — the invoice document renders next to the editor and updates
  on every keystroke.
- **PDF export** — one click renders the preview to a downloadable PDF
  (`html2canvas-pro` + `jspdf`).
- **Invoice details** — number, date, and billing period, which **default to the
  current month** (invoice dated month-end, period spanning first→last day).
- **Parties** — your details (From) and the client's (Bill To).
- **Services & work summary** — description, hourly rate, working days, and hours per
  day; total hours and **total amount due** are computed automatically, with money
  math done in integer cents to avoid rounding drift.
- **Payment details** — currency, method, account holder, bank, account number, a
  SWIFT/IBAN/Other identifier, and an optional **bank logo or payment QR** image.
- **Notes & sign-off** — a note with an optional link, a closing message, and a
  signature image with a sign-off name.
- **Quick-fill** — securely fill your standing details from a **passphrase-protected,
  encrypted preset** (see below).
- **Responsive** — works on mobile and desktop; native date inputs behave correctly
  on iOS Safari.

## Tech Stack

| Concern       | Choice                                                        |
| ------------- | ------------------------------------------------------------ |
| Framework     | React 19 (function components + hooks)                        |
| Language      | TypeScript (strict)                                          |
| Styling       | Tailwind CSS v4 (`@theme` tokens, no config file)            |
| UI primitives | shadcn/ui (Radix) — owned in `src/shared/ui`                 |
| Forms         | TanStack Form                                                |
| Fonts         | Poppins, self-hosted via `@fontsource/poppins`               |
| PDF export    | `html2canvas-pro` + `jspdf`                                  |
| Build / dev   | Vite                                                         |

## Getting Started

```bash
npm install
npm run dev      # start the dev server (Vite)
```

Then open the URL Vite prints (default http://localhost:5173).

### Commands

```bash
npm run dev      # start dev server
npm run build    # type-check + production build
npm run lint     # eslint
npm run preview  # preview the production build
```

## Project Structure

`src/` follows Feature-Sliced Design — a layer may only import from layers below it
(`app → pages → widgets → features → entities → shared`):

```
src/
  app/         providers, global styles, root App
  pages/       route-level screens (invoice)
  widgets/     invoice-editor, invoice-preview
  features/    quick-fill
  entities/    invoice (types, totals, defaults)
  shared/      ui/ lib/ config/ types/
```

Import via the `@/` alias (maps to `src/`), e.g. `import { cn } from '@/shared/lib'`.

## Quick-fill Preset

Your standing details (name, bank info, logo, signature) can be stored as an
**encrypted preset** and filled into the invoice by entering a passphrase — decrypted
in the browser with AES-GCM (PBKDF2-derived key). The committed
`public/invoice-preset.enc` is ciphertext and useless without the passphrase.

Helper scripts (run locally; the passphrase is prompted, never stored):

```bash
node scripts/encrypt_preset.mjs preset.json                   # create the encrypted blob
node scripts/decrypt_preset.mjs                               # decrypt back to editable JSON
node scripts/patch_preset.mjs payment.method "Bank Transfer"  # change one field in place
```

## Development Workflow

Non-trivial features are specified before they're built:
`/specify` → `/plan` → `/tasks` → `/implement`, with artifacts under `specs/`.
See [`CLAUDE.md`](CLAUDE.md) for conventions and the full workflow.
