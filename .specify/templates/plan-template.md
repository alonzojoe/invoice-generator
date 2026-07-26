# Design: [FEATURE NAME]

> Stage 2 of SDD — the **HOW**. Reads from `spec.md`. This is where technology,
> architecture, and trade-offs live. Must satisfy every requirement in the spec and
> comply with the constitution.

**Feature:** `NNN-feature-name`
**Spec:** ./spec.md

## Approach
High-level description of the technical approach and why.

## Data Model
Types and shapes introduced or changed. Prefer real TypeScript.

```ts
type Example = {
  id: string
  // …
}
```

## Components
| Component        | Location                          | Responsibility            |
| ---------------- | --------------------------------- | ------------------------- |
| `ComponentName`  | `src/features/…/ComponentName.tsx`| …                         |

## State & Data Flow
Where state lives, how it flows, what's derived vs. stored.

## Key Decisions
- **Decision:** … — **Rationale:** … — **Alternatives considered:** …

## Constitution Check
Confirm compliance (or note justified exceptions):
- [ ] Client-side / privacy-first
- [ ] Correct money math (single currency util)
- [ ] Composition over configuration
- [ ] Accessible by default
- [ ] Type-safe (no `any`)
- [ ] Simple state

## Risks / Edge Cases
- …
