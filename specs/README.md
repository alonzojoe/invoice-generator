# Specs

Home for spec-driven development artifacts. One folder per feature, numbered
sequentially.

```
specs/
  001-invoice-line-items/
    spec.md      # WHAT & WHY   (/specify)
    design.md    # HOW          (/plan)
    tasks.md     # work list    (/tasks)
  002-…/
```

## Flow

1. `/specify <feature description>` → creates the folder + `spec.md`
2. `/plan` → adds `design.md`
3. `/tasks` → adds `tasks.md`
4. `/implement` → writes the code, checking off tasks

Templates live in `.specify/templates/`. Project principles live in
`.specify/memory/constitution.md`. See the root `CLAUDE.md` for the full workflow.
