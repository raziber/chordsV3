# AGENTS.md — Codex Project Rules

## Structure

- components/: PascalCase.tsx (e.g. LoginScreen.tsx)
- contexts/: PascalCaseContext.tsx (e.g. AuthContext.tsx)
- hooks/: useCamelCase.ts
- services/: camelCaseService.ts
- utils/: camelCase.ts
- config/: camelCase.ts
- constants/:
  - colors.ts — color palette
  - spacing.ts — spacing tokens
  - STRINGS.ts — app strings
  - dimensions.ts — breakpoints, sizes
- types/: PascalCase.types.ts or domain.types.ts
- app/: pages/screens
- tests: **tests**/ folders inside modules

## Naming

- Variables/functions: camelCase
- Constants: UPPER_SNAKE_CASE
- Classes/components/contexts: PascalCase
- Constants file names: colors.ts, spacing.ts, STRINGS.ts, etc.
- No index.ts files in core folders (components/, hooks/, services/, utils/, constants/)

## Code Style

- Functional components + hooks only; no class components
- `const` preferred; `let` only if reassignment needed
- No magic numbers/strings — use constants
- `StyleSheet.create` for styling; no inline styles
- Prettier style: 2-space indent, single quotes, trailing commas
- Functions: 4–6 lines preferred; split longer ones
- Break components >50 lines into subcomponents
- Comment file purpose at top, include author line: Razi Berg
- Comment sections with clear headers (e.g. // ================= Handlers =================)

## Testing

- Jest with jest-expo preset
- Test files: fileName.test.ts / fileName.test.tsx
- Structure: utils/**tests**/, services/**tests**/, hooks/**tests**/, components/**tests**/
- Commands: npm test, npm run test:coverage
- Target 80%+ business logic coverage

## Refactoring

- Follow structure, naming, style, and testing rules
- Rename files/variables for clarity; no abbreviations
- Split files or move as needed to fit structure
- Remove dead code, magic numbers, unused vars
- Update tests and external references if touched
- Keep commits focused on the refactor scope

## Git

- Stage only related files
- Commit messages:
  - Short (<50 chars), present tense, clear
  - Example: `Refactor authService login`
  - Optional short body if needed

## Terminal

- Use PowerShell syntax
- Use `;` instead of `&&` when chaining
- Escape paths with special characters
