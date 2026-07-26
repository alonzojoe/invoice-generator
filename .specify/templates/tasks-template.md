# Tasks: [FEATURE NAME]

> Stage 3 of SDD — the ordered work list. Reads from `design.md`. Each task is
> small, independently verifiable, and checked off during `/implement`.

**Feature:** `NNN-feature-name`
**Design:** ./design.md

## Tasks
Order matters — later tasks may depend on earlier ones. Keep each task to a single
focused change that type-checks and lints on its own.

- [ ] **T1** — [Setup] Create the slice folder(s) + `index.ts` public API
- [ ] **T2** — [Types] Define … in the entity's `model` / `@/shared/types`
- [ ] **T3** — [Component] Build `…` (presentational) in the slice's `ui/`
- [ ] **T4** — [Logic] Implement … helper in `@/shared/lib`
- [ ] **T5** — [Wire-up] Compose the slice into its widget/page
- [ ] **T6** — [Polish] a11y labels, empty/error states
- [ ] **T7** — [Verify] `npm run build` + `npm run lint` clean; acceptance criteria met

## Notes
- Reference the acceptance criteria from spec.md as you complete tasks.
- Update this file's checkboxes as tasks finish.
