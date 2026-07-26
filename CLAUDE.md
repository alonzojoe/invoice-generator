# Invoice Generator — Project Guide

A client-side invoice generator built with **React + TypeScript + Tailwind CSS**.
This project follows **Spec-Driven Development (SDD)**: every non-trivial feature is
specified, designed, and broken into tasks *before* any implementation code is written.

---

## Tech Stack

| Concern      | Choice                                    |
| ------------ | ----------------------------------------- |
| Framework    | React 19 (function components + hooks)    |
| Language     | TypeScript (strict)                       |
| Styling      | Tailwind CSS v4 (utility-first, no config file — configured in `src/index.css` via `@theme`) |
| Build/dev    | Vite                                      |
| Lint         | ESLint (`npm run lint`)                   |

No component library is used — UI is composed from primitives styled with Tailwind.

### Commands

```bash
npm run dev      # start dev server (Vite)
npm run build    # type-check + production build
npm run lint     # eslint
npm run preview  # preview the production build
```

---

## Spec-Driven Development Workflow

Features move through four stages. Each stage has a slash command and produces a
committed artifact under `specs/NNN-feature-name/`.

```
/specify  →  spec.md    (WHAT & WHY — requirements, user stories, acceptance criteria)
/plan     →  design.md  (HOW — architecture, components, data models, decisions)
/tasks    →  tasks.md   (ordered, checkable implementation tasks)
/implement→  code       (execute tasks.md, checking off items as you go)
```

**Rules:**

1. **No implementation without a spec.** For anything beyond a trivial fix, start
   with `/specify`. If a user asks to "just build X", create the spec first, confirm
   it, then proceed.
2. **spec.md contains no technology.** It describes user-facing behavior and
   acceptance criteria only. Tech decisions live in design.md.
3. **Each stage builds on the previous.** `/plan` reads spec.md; `/tasks` reads
   design.md; `/implement` reads tasks.md.
4. **Mark ambiguities**, don't guess. Use `[NEEDS CLARIFICATION: question]` in specs
   and surface them to the user before moving on.
5. **The constitution wins.** `.specify/memory/constitution.md` holds
   non-negotiable principles. If a spec or design conflicts with it, flag it.

Feature folders are numbered sequentially: `001-`, `002-`, … Look at existing
folders in `specs/` to pick the next number.

---

## Project Architecture

```
src/
  components/        Reusable, presentational UI primitives (Button, Input, Card…)
  features/          Feature modules (self-contained: components + hooks + logic)
    invoice/
      components/    Invoice-specific components (LineItemRow, InvoicePreview…)
      hooks/         Feature hooks (useInvoice…)
      types.ts       Feature-local types
  hooks/             App-wide reusable hooks
  lib/               Pure helpers (currency formatting, totals math, pdf export…)
  types/             Shared/global TypeScript types
  App.tsx            Root component / layout
  main.tsx           Entry point
  index.css          Tailwind import + @theme design tokens
```

Create folders as features need them — don't scaffold empty directories ahead of time.

---

## Coding Conventions

- **Components:** function components only. One component per file; filename matches
  the component (`LineItemRow.tsx` exports `LineItemRow`). Co-locate a component's
  types in the same file unless shared.
- **Props:** define an explicit `type Props = { … }`. Prefer required props; use
  optional only when there's a sensible default.
- **State:** keep state as local as possible. Lift only when shared. Derive values
  (totals, tax) during render or with `useMemo` — never store derived state.
- **Money:** never use floats for money math carelessly. Compute in the smallest
  unit (cents) or use a dedicated helper in `src/lib/`. All formatting goes through
  one currency util — don't inline `toLocaleString`/`toFixed` across components.
- **Styling:** Tailwind utility classes in JSX. No inline `style` except for truly
  dynamic values. Extract repeated class strings into a component, not a `@apply`
  soup.
- **Colors — no hardcoding.** Never use arbitrary color values in components
  (e.g. `bg-[#432432]`, `text-[rgb(...)]`). **Every color must be declared as an
  `@theme` token in `src/index.css`** and used by its token name
  (e.g. `bg-brand`, `text-ink`). Adding a color = adding a token first.
- **Class merging:** compose/merge class names with the `cn` helper from
  `src/lib/utils.ts` (clsx + tailwind-merge). Always accept an optional
  `className?: string` prop on reusable components and merge it with `cn` so
  conflicting utilities resolve predictably.
  ```tsx
  import { cn } from '../lib/utils'
  <button className={cn('px-3 py-2 bg-brand text-brand-fg', className)} />
  ```
- **Types:** `strict` is on. No `any` — use `unknown` + narrowing if needed.
  Prefer `type` aliases over `interface` for consistency.
- **Imports:** relative within a feature; absolute-ish from `src/` roots otherwise.
- **Accessibility:** label every input, use semantic elements, keyboard-usable
  controls. This is a form-heavy app — a11y is a first-class requirement.

## Definition of Done (per task)

- [ ] Type-checks (`npm run build`)
- [ ] Lints clean (`npm run lint`)
- [ ] Matches the acceptance criteria in the feature's spec.md
- [ ] Corresponding task checked off in tasks.md
