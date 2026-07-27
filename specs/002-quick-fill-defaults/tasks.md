# Tasks: Quick-Fill Defaults

> Stage 3 of SDD — the ordered work list. Reads from `design.md`.

**Feature:** `002-quick-fill-defaults`
**Design:** ./design.md

## Tasks

- [x] **T1** — [Setup] Ignore the `.env*` family so a local plaintext preset never
  reaches git. *(CR-1)*
- [x] **T2** — [Tooling] `scripts/encrypt_preset.mjs`: read a plaintext preset JSON,
  prompt for the passphrase without echoing it, derive a key (PBKDF2-SHA-256, 250k,
  16-byte salt), encrypt with AES-GCM (12-byte IV), print
  `base64(salt||iv||ct)` to `public/invoice-preset.enc`. *(design "Generating the ciphertext")*
- [x] **T3** — [Config] Generate `public/invoice-preset.enc` from the owner's details
  and document regeneration. *(CR-1, CR-2)*
- [x] **T4** — [Logic] `src/features/quick-fill/lib/decrypt_preset.ts`:
  `decryptPreset(envelope, passphrase)` → `Invoice`, mirroring the script's parameters
  via Web Crypto. Throws on a wrong passphrase. *(CR-3)*
- [x] **T5** — ~~Secret triple-press knock hook.~~ Superseded by T8c: the hidden gesture
  was undiscoverable on a phone and bought nothing, since confidentiality comes from the
  encryption rather than from hiding the trigger. Hook deleted.
- [x] **T6** — [Component] `src/features/quick-fill/ui/quick_fill_dialog.tsx`: obscured
  passphrase field, pending state during derivation, inline error on failure, state
  reset on open, autofocus + Enter + Escape. Barrel the feature. *(AC-3…AC-7)*
- [x] **T7** — [Cleanup] Delete `createSampleInvoice()` — the plaintext preset with the
  real account number. *(CR-4)*
- [x] **T8** — [Wire-up] Make the header logo the trigger in `InvoicePage`: wrap in a
  keyboard-reachable button, open the dialog on the third press, and apply the preset on
  success. Hide the trigger when no preset file is present. *(AC-4, AC-8, AC-9)*
- [x] **T8a** — [Logic] `applyInvoice(form, invoice)` in the editor widget.
  `form.reset(values)` leaves the store untouched in @tanstack/react-form 1.33 — verified
  against a live form — so assign each top-level field instead. *(AC-4, AC-8)*
- [x] **T8b** — [Component] Add `react-hot-toast`: `Toaster` at the app root, success
  toast on unlock and error toast on a wrong passphrase, alongside the inline error.
- [x] **T8c** — [Component] Replace the logo knock with a key icon button beside
  "Preview & Export": one press, `size-10` on phones for a thumb-sized target and
  `size-8` above `md`, hidden when no preset is configured. *(AC-1, AC-2, AC-9)*
- [x] **T9** — [Verify] `npm run build` + `npm run lint` clean. Walk every acceptance
  criterion in the browser: three presses open the prompt, one or two do nothing, spaced
  presses do not accumulate, wrong passphrase errors without touching the form, correct
  passphrase fills all fields and the preview updates.

- [x] **T10** — [Config] Move the blob from `VITE_INVOICE_PRESET` to
  `public/invoice-preset.enc` and fetch it at runtime: at 38 512 characters it exceeds
  Netlify's 5 000-character environment variable cap, and an inlined env var was never
  more private than a committed file. *(CR-1)*

## Notes
- **Dependency order:** T1 → T2 → T3 produce the ciphertext everything else reads.
  T4/T5 are independent; T6 needs both; T8 needs T6 and T7.
- **Acceptance-criterion coverage:** AC-1/AC-2→T5; AC-3…AC-7→T6; AC-4/AC-8/AC-9→T8;
  CR-1→T1/T3; CR-2→T2/T3; CR-3→T4; CR-4→T7. Final verification in T9.
