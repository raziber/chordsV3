---
applyTo: "constants/**/*.ts"
---

# Constants Instructions

- Define all constants in the `constants/` directory — no magic numbers or strings in components, services, hooks, etc.
- Group constants logically by domain:
  - `colors.ts` — app color palette
  - `spacing.ts` — spacing tokens
  - `strings.ts` or `STRINGS.ts` — app strings / labels
  - `dimensions.ts` — size / breakpoint constants
- Use **named exports** — no default exports
- File names: `camelCase.ts` (e.g. `colors.ts`, `spacing.ts`) or `UPPER_SNAKE_CASE.ts` for all-caps constants (e.g. `STRINGS.ts`)
- Prefer small, focused files over one massive constants file
- Example:
  ```ts
  export const PRIMARY_COLOR = "#123456";
  export const BASE_SPACING = 8;
  export const LOGIN_LABEL = "Login";
  ```
