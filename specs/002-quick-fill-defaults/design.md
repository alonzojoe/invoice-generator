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

`.env` → `VITE_INVOICE_PRESET`, read via `import.meta.env`.

Vite inlines `VITE_`-prefixed variables into the bundle, so this is **not** a hiding
place — it is exactly as public as the source. That is acceptable here precisely because
the value is ciphertext. It buys two things: the blob stays out of git (`.env` is
ignored), and re-encrypting with new details needs no code change.

The passphrase is never an env var. Putting it in `.env` would inline it next to the
ciphertext and defeat the whole scheme.

If `VITE_INVOICE_PRESET` is absent the feature disables itself — the trigger does
nothing — so a fresh clone without `.env` still builds and runs.

## Generating the ciphertext

`scripts/encrypt_preset.mjs`, run by hand:

```
node scripts/encrypt_preset.mjs preset.json
```

Prompts for the passphrase (never echoed, never taken as an argv so it stays out of
shell history), prints the env line to paste. Node's `webcrypto` is used so the script
and the browser share one implementation and cannot drift.

The plaintext `preset.json` is the owner's to keep locally; `.gitignore` covers `*.local`
and the `.env*` family, and the file is deleted after use.

## Structure (FSD)

```
src/features/quick-fill/
  lib/decrypt_preset.ts      decryptPreset(envelope, passphrase) -> Invoice
  model/use_secret_knock.ts  usePressCount(count, windowMs) -> handler
  ui/quick_fill_dialog.tsx   passphrase modal
  index.ts
```

`features/` may import `entities/` and `shared/`, which is all this needs: the `Invoice`
type from the entity, `Dialog`/`Input`/`Button` from `shared/ui`. The page composes it —
consistent with `app → pages → widgets → features → entities → shared`.

The existing `createSampleInvoice()` in `entities/invoice/config/defaults.ts` holds the
real details in plaintext and is unused. It is deleted (CR-4).

## Trigger

The header logo. It is the only chrome that is always present and carries no action, so
overloading it costs nothing and hints at nothing (AC-9).

`usePressCount` counts presses and resets when the gap between two exceeds the window
(AC-2), returning a handler for `onClick`. The window is 600 ms — comfortable for a
deliberate triple-press, short enough that unrelated clicks minutes apart never
accumulate.

Wrapping the logo in a `<button>` keeps it keyboard reachable, which the constitution
requires of every control. It gets `aria-label="Invoicely DEV"` — naming the thing the
user sees, not the easter egg.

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
