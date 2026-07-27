# Spec: Quick-Fill Defaults

> Stage 1 of SDD — WHAT & WHY. No technology decisions here.

**Feature:** `002-quick-fill-defaults`
**Status:** Draft

## Problem

The owner of this generator raises what is essentially the same invoice every month:
the same sender, the same client, the same rate, the same payment details. Today every
one of those fields has to be retyped from scratch on each visit, which is slow and
invites typos in figures that matter (account number, rate, hours).

They want a shortcut that fills the whole form with their standing details in one
action. Because those details are personal and banking information, the shortcut has to
ask for a passphrase, and the details must be unreadable to anyone who does not have it —
including anyone who inspects the page or the repository.

## Goals

- Fill every invoice field with the owner's standing details in one action.
- Require a passphrase before the details are revealed.
- Reachable in one press, on a phone as well as a desktop.

## Non-goals

- Hiding the trigger. The button is plainly visible; confidentiality rests on the
  encryption, not on the control being hard to find.
- Server-side access control. This is a client-side app, so protection is limited to
  what encryption at rest can give. See "Risks".
- Storing or editing multiple presets. One preset is enough.
- Remembering the unlock between visits.

## User stories

1. **As the owner**, I press the key button, enter my passphrase, and the form fills
   with my standing details so I can adjust the month and export.
2. **As the owner**, if I mistype the passphrase I am told so and can retry without
   losing my place.
3. **As a casual visitor**, I can press the key button but cannot get past the
   passphrase prompt, and the details stay encrypted.

## Acceptance criteria

- **AC-1** A key button in the header opens the passphrase prompt in one press.
- **AC-2** The button is a comfortable touch target on a phone and does not push the
  header into a horizontal scroll.
- **AC-3** The prompt has a single obscured passphrase field and a confirm action.
- **AC-4** The correct passphrase closes the prompt and replaces every field in the form
  with the standing details listed in "Preset contents".
- **AC-5** An incorrect passphrase shows an inline error, keeps the prompt open, clears
  the field, and leaves the form untouched.
- **AC-6** Reopening the prompt after a failure starts clean, with no error showing.
- **AC-7** The prompt is keyboard operable end to end: the field takes focus on open,
  Enter submits, Escape closes.
- **AC-8** After filling, the live preview and the exported PDF reflect the new values
  with no further action.
- **AC-9** The trigger is hidden entirely when no preset is configured.

## Preset contents

| Field | Value |
| --- | --- |
| Invoice number | INV-007 |
| Invoice date | 30 June 2026 |
| Billing period | 1 – 30 June 2026 |
| From | Joenell C. Alonzo — San Vicente, Santo Tomas, Pampanga, Philippines 2020 |
| Bill to | PROMEET — 24-26 Arcadia Avenue, Fin009, London, United Kingdom, N3 2JU |
| Description | Frontend developer work rendered for client Agwanet based on the approved schedule and submitted timesheet. |
| Hourly rate | $8.00 USD |
| Working days | 22 |
| Hours per day | 6 |
| Note | Full daily breakdown is available in the attached — linking to the owner's timesheet |
| Currency | USD |
| Payment method | GoTyme Bank |
| Account holder | JOENELL CANLAS ALONZO |
| Bank | GoTyme Bank |
| Account number | 018469301119 |
| SWIFT | GOTYPHM2XXX |
| Closing | Thank you for the opportunity to work with your team. / Please let me know if you need any clarification or additional details. |
| Sign-off | Joenell C. Alonzo |
| Bank logo | GoTyme mark, shown beside the payment details |
| Signature | Handwritten signature, overlaid on the printed sign-off name |

Derived totals (132 hours, $1,056.00 USD) are computed from rate × days × hours and are
not stored.

Both images are carried inside the preset as data URLs, so they are encrypted with
everything else and restored by the same single unlock — nothing to re-attach by hand
each month. The signature must keep its alpha channel: it sits on top of the printed
name, and an opaque background would blank the name out.

## Confidentiality requirement

The preset carries personal and banking details, so it must not be readable by anyone
who loads the page or reads the repository.

- **CR-1** The preset is stored encrypted. Only ciphertext is ever committed or shipped
  to the browser.
- **CR-2** The passphrase is the only thing that turns the ciphertext back into readable
  values, and it is never stored — not in the repository, not in the shipped
  application, not in the browser between visits.
- **CR-3** A wrong passphrase yields nothing usable, and is indistinguishable from the
  data simply not being there.
- **CR-4** The plaintext preset does not exist anywhere in the repository or its history
  going forward.

## Risks

- **A published ciphertext can be attacked offline.** Anyone can download the encrypted
  blob and try passphrases against it at their own pace, with no rate limit. The
  strength of the whole scheme is therefore the strength of the passphrase; key
  derivation is deliberately slowed to make each guess expensive, but a short or
  guessable passphrase will not hold up.
- **Already-committed plaintext stays in git history.** The current sample preset with
  the real account number is in earlier commits. Removing it now stops it appearing in
  future checkouts but does not erase it from history — see "Open questions".

## Open questions

- [NEEDS CLARIFICATION: The account number and SWIFT are already present in earlier
  commits. If this repository is (or will be) pushed anywhere others can read, that
  history needs rewriting or the account details treating as disclosed.]
