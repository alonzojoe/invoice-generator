# Project Constitution

Non-negotiable principles for the Invoice Generator. Specs and designs that
conflict with these must be flagged and reconciled before implementation.

## 1. Spec before code
Every non-trivial feature starts as a spec. No feature is "done" until its spec's
acceptance criteria are met.

## 2. Client-side & privacy-first
The app runs entirely in the browser. Invoice data is the user's — do not add
network calls, tracking, or third-party data collection without an explicit spec
that the user has approved. Persistence (if any) is local (localStorage/IndexedDB).

## 3. Correct money math
Financial calculations must be exact and predictable. Never trust naive float
arithmetic for totals, tax, or discounts. All money formatting flows through a
single utility. Rounding rules are defined once and applied consistently.

## 4. Composition over configuration
UI is built from small, focused, reusable components. Prefer composing primitives
over large monolithic components or heavy dependencies.

## 5. Accessible by default
Every interactive control is labeled, keyboard-operable, and screen-reader friendly.
Accessibility is an acceptance criterion, not a follow-up.

## 6. Type-safe
TypeScript `strict` mode stays on. No `any`. Types model the real domain
(Invoice, LineItem, Party, etc.) and are the source of truth.

## 7. Simple state
Keep state local and minimal. Never store what can be derived. Reach for global
state or external libraries only when a spec justifies it.

## 8. Ship small, verifiable slices
Break work into tasks that each type-check, lint, and demonstrably satisfy part of
the spec. Avoid big-bang changes.
