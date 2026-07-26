---
description: Create a feature spec (WHAT & WHY) — stage 1 of spec-driven development
---

Create a new feature specification from this description:

$ARGUMENTS

Steps:
1. Pick the next sequential feature number by looking at existing folders in `specs/`
   (e.g. if `001-…` exists, use `002-`). Derive a short kebab-case slug from the
   description.
2. Create `specs/NNN-slug/spec.md` using the template at
   `.specify/templates/spec-template.md`.
3. Fill in Summary, User Stories, Functional Requirements, and Acceptance Criteria
   based on the description.
4. **Do not include any technology or implementation details** — this file is about
   user-facing behavior only. That belongs in `/plan`.
5. Where the description is ambiguous, add `[NEEDS CLARIFICATION: question]` rather
   than guessing, and list those under Open Questions.
6. Check the spec against `.specify/memory/constitution.md`.

When done, summarize the spec and explicitly ask the user to resolve any open
questions before moving to `/plan`.
