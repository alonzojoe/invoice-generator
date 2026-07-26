---
description: Break a design into an ordered task list — stage 3 of spec-driven development
---

Generate the implementation task list for a feature.

Target feature: $ARGUMENTS
(If no feature is given, use the most recently created folder in `specs/`.)

Steps:
1. Read the feature's `design.md` (and `spec.md` for acceptance criteria).
2. Create `tasks.md` using `.specify/templates/tasks-template.md`.
3. Break the design into small, ordered, independently verifiable tasks. Each task
   should type-check and lint on its own. Sequence by dependency (types →
   presentational components → logic → wire-up → polish → verify).
4. Tag each task with a short category, e.g. [Setup] [Types] [Component] [Logic]
   [Wire-up] [Polish] [Verify].
5. Ensure the final tasks cover every acceptance criterion and a verification step
   (`npm run build` + `npm run lint`).

When done, show the task list and hand off to `/implement`.
