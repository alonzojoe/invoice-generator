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
| UI primitives| **shadcn/ui** — components copied into `src/shared/ui` (Radix behavior + Tailwind styling; we own the code) |
| Fonts        | Poppins, self-hosted via `@fontsource/poppins` (no CDN) |
| PDF export   | `html2canvas-pro` + `jspdf` (client-side snapshot; use the `-pro` fork — classic html2canvas can't parse Tailwind v4 `oklch()` colors) |
| Build/dev    | Vite                                      |
| Lint         | ESLint (`npm run lint`)                   |

UI is composed from **shadcn/ui primitives** that live in `src/shared/ui` — they are
copied into the repo and owned/edited like any other code (not a black-box runtime
component library). Compose these primitives; reach for a new heavy dependency only
when a spec justifies it. Add shadcn components with `npx shadcn@latest add <name>`.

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

## Project Architecture — Feature-Sliced Design (FSD)

The `src/` tree follows [Feature-Sliced Design](https://feature-sliced.design).
Layers are ordered by responsibility; **a layer may only import from layers below
it** (never sideways within the same layer, never upward).

```
src/
  main.tsx           Entry point (mounts app)
  app/               Providers, routing, global styles, root App component
    styles/index.css   Tailwind import + @theme design tokens
    App.tsx
  pages/             Route-level screens (compose widgets/features/entities)
  widgets/           Large self-sufficient UI blocks (invoice-editor, app-header)
  features/          User interactions (add-line-item, export-pdf)
  entities/          Business domain models (invoice, line-item, party)
  shared/            Reusable, business-agnostic code
    ui/              Presentational primitives (Button, Input, Card)
    lib/             Helpers (cn, currency/date utils)
    config/          Constants and configuration
    types/           Shared TypeScript types
```

**Import direction:** `app → pages → widgets → features → entities → shared`.

**Slices & segments.** Within `pages/widgets/features/entities`, each slice is a
folder (e.g. `features/add-line-item/`) split into segments: `ui/`, `model/`
(state, logic), `lib/`, `api/`, `config/`. Each slice exposes a public API via an
`index.ts` barrel — **import from the slice root, not deep paths.**

**Path alias:** import with `@/…` (maps to `src/`), e.g.
`import { cn } from '@/shared/lib'`. Never use `../../..` across layers.

Create slices/segments as features need them — don't scaffold empty ones ahead of
time. The layer folders themselves already exist (each has a short README).

---

## Coding Conventions

- **Components:** function components only. One component per file. **All filenames are
  `snake_case`** (`line_item_row.tsx` exports `LineItemRow`; `compute_totals.ts` exports
  `computeTotals`) — the file name is snake_case, the exported symbol keeps its normal
  casing. Co-locate a component's types in the same file unless shared.
- **Comments:** keep them minimal — write self-explanatory code and comment only the
  non-obvious "why", not the "what".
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
  (e.g. `bg-[#432432]`, `text-[rgb(...)]`). **Every color must be declared as a
  token in `src/app/styles/index.css`** and used by its token name
  (e.g. `bg-brand`, `text-ink`). Adding a color = adding a token first. This covers
  both our `@theme` tokens and the design tokens shadcn's `init` writes into that same
  file (`bg-background`, `text-foreground`, `border-input`, …) — shadcn primitives may
  use their own tokens; app/invoice UI uses the project tokens.
- **Class merging:** compose/merge class names with the `cn` helper from
  `src/lib/utils.ts` (clsx + tailwind-merge). Always accept an optional
  `className?: string` prop on reusable components and merge it with `cn` so
  conflicting utilities resolve predictably.
  ```tsx
  import { cn } from '@/shared/lib'
  <button className={cn('px-3 py-2 bg-brand text-brand-fg', className)} />
  ```
- **Types:** `strict` is on. No `any` — use `unknown` + narrowing if needed.
  Prefer `type` aliases over `interface` for consistency.
- **Imports:** use the `@/` alias across slices/layers; relative only within the
  same slice. Respect FSD import direction and import slices via their `index.ts`.
- **Accessibility:** label every input, use semantic elements, keyboard-usable
  controls. This is a form-heavy app — a11y is a first-class requirement.

## Definition of Done (per task)

- [ ] Type-checks (`npm run build`)
- [ ] Lints clean (`npm run lint`)
- [ ] Matches the acceptance criteria in the feature's spec.md
- [ ] Corresponding task checked off in tasks.md
- [ ] **Auto-committed** (see below)

## Auto-commit (during `/implement`)

Commit **automatically after each completed task** — no need to ask first. One clean,
focused commit per task:

1. Finish the task and confirm it meets the Definition of Done above (build + lint pass).
2. Check off the task in `tasks.md`.
3. Stage the task's changes and commit with a **Conventional Commit** message whose
   scope reflects the FSD slice/layer touched, e.g.:
   - `feat(entities): add invoice money math (integer cents)`
   - `feat(shared): scaffold shadcn Button/Input primitives`
   - `feat(widgets): add InvoiceDocument preview`
   - `chore(deps): add html2canvas-pro, jspdf, @fontsource/poppins`
4. **No Claude co-author trailer** and no attribution footer (enforced in
   `.claude/settings.json`; keep it that way).

Keep commits atomic — if a task naturally splits, make more than one small commit rather
than one sprawling commit. Never bundle unrelated tasks into a single commit. Work on a
feature branch, not `main`.
