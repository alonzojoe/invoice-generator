# Design: Quick-Fill Defaults

> Stage 2 of SDD — HOW. Reads from `spec.md`.

**Feature:** `002-quick-fill-defaults`
**Spec:** ./spec.md

## Approach

The preset is encrypted once, offline, with a passphrase-derived key. Only the resulting
ciphertext is committed and shipped. The passphrase lives in the owner's head; typing it
into the prompt derives the key again and decrypts the blob in the browser.

Nothing in the shipped bundle can be turned back into the invoice details without the
passphrase, which satisfies CR-1 through CR-3. There is no separate password check to
get right: AES-GCM is authenticated, so a wrong key fails the integrity tag and
decryption throws. Wrong passphrase and corrupt blob are the same failure (CR-3).

## Crypto

All primitives come from Web Crypto (`crypto.subtle`) — no new dependency.

| Concern | Choice | Why |
| --- | --- | --- |
| Key derivation | PBKDF2-HMAC-SHA-256, 250 000 iterations | Available in Web Crypto everywhere; iteration count makes each offline guess cost real time |
| Encryption | AES-GCM, 256-bit | Authenticated — detects a wrong key rather than emitting garbage |
| Salt | 16 random bytes, per encryption | Stops precomputation against a shared derivation |
| IV | 12 random bytes, per encryption | Required unique-per-key for GCM |

**Envelope.** `base64( salt[16] || iv[12] || ciphertext )` — one opaque string, easy to
paste into an env var.

**Why not a password hash.** Storing `sha256(passphrase)` alongside a plaintext preset
would gate the UI while leaving the data readable in the bundle. Deriving the key from
the passphrase means there is nothing to read without it.

## Where the ciphertext lives

`public/invoice-preset.enc`, fetched at runtime.

An env var (`VITE_INVOICE_PRESET`) was the first choice, on the reasoning that the blob
should stay out of git. That was wrong on both counts. Vite inlines `VITE_`-prefixed
values into the bundle, so an env var is exactly as public as a committed file — it hid
nothing. And once the bank logo and signature went into the preset the blob reached
38 512 characters, past Netlify's 5 000-character cap on environment variables, so it
could not be set at all.

Committing ciphertext was always what CR-1 asked for. As a static file it has no size
ceiling, needs no host configuration, and cannot drift out of sync with the local copy
the way a pasted variable does. `netlify.toml` marks it `no-cache` so a redeploy never
serves a stale preset.

The passphrase is never stored — not here, not in an env var, not in the browser.

If the file is absent the feature disables itself and the trigger is not rendered, so a
fresh clone still builds and runs. The fetch also rejects an HTML body, because an SPA
host answers a missing path with `index.html` and HTTP 200 rather than a 404.

## Generating the ciphertext

`scripts/encrypt_preset.mjs`, run by hand:

```
node scripts/encrypt_preset.mjs preset.json
```

Prompts for the passphrase (never echoed, never taken as an argv so it stays out of
shell history), prints the env line to paste. Node's `webcrypto` is used so the script
and the browser share one implementation and cannot drift.

The script writes `public/invoice-preset.enc` directly. The plaintext `preset.json` is
the owner's to keep locally and is deleted after use.

## Structure (FSD)

```
src/features/quick-fill/
  lib/decrypt_preset.ts      decryptPreset(envelope, passphrase) -> Invoice
  ui/quick_fill_dialog.tsx   passphrase modal
  index.ts
```

`features/` may import `entities/` and `shared/`, which is all this needs: the `Invoice`
type from the entity, `Dialog`/`Input`/`Button` from `shared/ui`. The page composes it —
consistent with `app → pages → widgets → features → entities → shared`.

The existing `createSampleInvoice()` in `entities/invoice/config/defaults.ts` holds the
real details in plaintext and is unused. It is deleted (CR-4).

## Trigger

A key icon button in the header, beside "Preview & Export" — one press, no gesture to
remember, and equally reachable by thumb or keyboard. It is `size-10` on phones for a
comfortable touch target, dropping to `size-8` above `md` to match the header's rhythm.

An earlier draft used a three-press "secret knock" on the logo. That was dropped: it was
undiscoverable on a phone, and hiding the trigger bought nothing — the confidentiality
comes from the encryption, not from the control being hard to find. The button is
rendered only when a preset is configured, so a fresh clone shows no dead affordance.

## Decryption flow

1. Modal submits → derive key from typed passphrase + embedded salt.
2. `crypto.subtle.decrypt` → throws on a wrong key.
3. Success → `JSON.parse` → `applyInvoice(form, preset)`, repopulating every field so
   preview and export re-render from the same state (AC-8). Success toast.
4. Failure → error toast plus an inline message, clear the field, keep focus (AC-5).

**Why not `form.reset(values)`.** It is documented to reset the form to the values
passed, but in `@tanstack/react-form` 1.33 it leaves the store untouched — verified
against a live form, where both the store and the inputs stayed empty afterwards.
`applyInvoice` assigns each top-level field with `setFieldValue`; nested objects
(`from`, `payment`, `work`) propagate to their child fields.

## Feedback

`react-hot-toast` for success/failure, with a `Toaster` mounted once at the app root.
The inline error stays as well: the toast is transient and the field-level message is
what a screen reader ties to the input via `Field`.

Derivation takes a moment at 250 000 iterations, so the confirm button shows a pending
state and is disabled while it runs.

State resets whenever the modal opens, so a previous failure never persists (AC-6).

## Alternatives considered

- **Plaintext preset behind a hashed password.** Simpler, but the details sit readable in
  the bundle — fails CR-1.
- **Fetching the preset from a server after auth.** Genuinely private, but this is a
  static client-side app by constitution; adding a backend is disproportionate.
- **`sessionStorage` for the unlocked preset.** Saves retyping across reloads at the cost
  of leaving plaintext details in the browser. Not worth it for a once-a-month action.
