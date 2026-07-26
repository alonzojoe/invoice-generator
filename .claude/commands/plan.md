---
description: Create a technical design (HOW) from a spec — stage 2 of spec-driven development
---

Create the technical design for a feature.

Target feature: $ARGUMENTS
(If no feature is given, use the most recently created folder in `specs/`.)

Steps:
1. Read the feature's `spec.md`. If it has unresolved `[NEEDS CLARIFICATION]`
   items, stop and ask the user before designing.
2. Create `design.md` in the same folder using `.specify/templates/plan-template.md`.
3. Define the data model (real TypeScript types), the components and where they live
   (follow the architecture in root `CLAUDE.md`), state/data flow, and key decisions
   with rationale.
4. Any new colors must be defined as `@theme` tokens in `src/index.css` — note them
   in the design, don't hardcode hex values in components.
5. Complete the **Constitution Check** section against
   `.specify/memory/constitution.md`. Flag any conflicts.
6. Ensure the design satisfies **every** functional requirement and acceptance
   criterion in the spec.

When done, summarize the approach and key decisions, then hand off to `/tasks`.
