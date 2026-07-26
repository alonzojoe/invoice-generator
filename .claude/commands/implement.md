---
description: Execute a feature's task list, writing the code — stage 4 of spec-driven development
---

Implement a feature by executing its `tasks.md`.

Target feature: $ARGUMENTS
(If no feature is given, use the most recently created folder in `specs/`.)

Steps:
1. Read the feature's `tasks.md`, `design.md`, and `spec.md`.
2. Work through the tasks **in order**. After completing each task, check its box in
   `tasks.md`.
3. Follow the conventions in root `CLAUDE.md`: function components, strict types (no
   `any`), Tailwind utilities, money math through a single util, accessible controls.
4. Any new color must be added as an `@theme` token in `src/index.css` — never
   hardcode hex values or use arbitrary color classes in components.
5. Keep changes small and verifiable. Run `npm run build` and `npm run lint`
   periodically and at the end — both must be clean.
6. Confirm every acceptance criterion in `spec.md` is satisfied.

When done, report which tasks were completed and confirm build + lint are green.
