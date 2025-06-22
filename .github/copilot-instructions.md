# Copilot Global Instructions

This is a React Native TypeScript app. Follow these conventions:

## Structure

- Components: `PascalCase.tsx` (e.g. `LoginScreen.tsx`, `Button.tsx`)  
  Located in: `components/`
- Contexts: `PascalCaseContext.tsx` (e.g. `AuthContext.tsx`, `ThemeContext.tsx`)  
  Located in: `contexts/`
- Hooks: `useCamelCase.ts` (e.g. `useAuth.ts`)  
  Located in: `hooks/`
- Services: `camelCaseService.ts` (e.g. `authService.ts`, `dataService.ts`)  
  Located in: `services/`
- Utils: `camelCase.ts` (e.g. `formatDate.ts`, `parseQuery.ts`)  
  Located in: `utils/`
- Config files: `camelCase.ts` (e.g. `firebaseConfig.ts`)  
  Located in: `config/`
- Constants:  
  Located in: `constants/`  
  Example files:
  - `colors.ts` — app color palette
  - `spacing.ts` — app spacing tokens
  - `STRINGS.ts` — app-wide string constants
  - `dimensions.ts` — breakpoints, sizes  
    Rules:
  - Group constants logically by domain (colors, spacing, strings, dimensions)
  - Each file should contain **only** constants of one domain
  - Use named exports; no default export
- Types: `PascalCase.types.ts` or `domain.types.ts` (e.g. `User.types.ts`, `auth.types.ts`)  
  Located in: `types/`
- Pages/screens:  
  Located in: `app/`  
  Includes route files (e.g. `app/(tabs)/search.tsx`, `app/(tabs)/index.tsx`, `app/_layout.tsx`)
- Assets:  
  Located in: `assets/`  
  Structure:

```

assets/
├── fonts/
├── images/
├── icons/ (if many)
├── logos/ (if many)

```

- Scripts:  
  Located in: `scripts/` (e.g. `run-on-pixel.ps1`)
- References / project notes:  
  Located in: `references/` (e.g. `vision.md`)
- Docs:  
  Located in: `docs/`  
  **Docs directory is for project-level documentation only** — architecture, services guide, hooks guide, setup instructions  
  ❗ Do **not** put logs, refactor summaries, update reports, or auto-generated change notes in `docs/`  
  ❗ Explain refactors/updates in chat or commit messages — no `.md` files for this  
  Use `kebab-case.md` naming (e.g. `architecture.md`, `services-guide.md`)  
  Organize docs by topic — do not tie doc filenames directly to specific code files
- Sandbox:  
  Located in: `sandbox/`  
  Used for random testing scripts and experiments
- **Index files (`index.ts`)**:  
  We do not use `index.ts` files in `components/`, `hooks/`, `services/`, `utils/`, `constants/`  
  If grouping by feature in future (e.g. `features/profile/`), `index.ts` may be used at the feature level

## File Naming

- Variables / functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Classes / components / contexts: `PascalCase`
- File names match primary export (e.g. `AuthContext.tsx` exports `AuthContext`)
- Constants file names describe content: e.g. `colors.ts`, `spacing.ts`, `STRINGS.ts`
- Env files: `.env`, `.env.example` in repo root

## Comments & Documentation Inside Code

- Every file should begin with a short comment explaining what the file is and what it does
- Include author line: `Author: Razi Berg`
- Each function should have a docstring _only if it adds clarity_ — skip for simple, self-explanatory functions
- Comments should be short, clear, and to the point — no unnecessary verbosity
- Comment sections clearly with distinct headers (e.g. `// ======================= Handlers =======================`)

## Documentation

- Markdown files (`.md`) live in `docs/` for project-level documentation
- Local `README.md` allowed in large folders for structure explanation
- Group related topics (e.g. all services in `services-guide.md`)
- For multi-topic files:
- Add an index at the top linking to sections
- Make each topic collapsible using `<details><summary>...</summary>...</details>`
- Include a proper heading inside collapsible sections so anchors work
- Prefer linking between docs rather than duplicating content
- **No auto-generated refactor/update `.md` files — explain changes in commits or chat**
- **Documentation integration:**
- Add entries to guides when creating new services/hooks/contexts/components
- Each entry should include the file name, short description, example usage if appropriate

## Refactoring

When refactoring a file:

- Follow **all conventions** in this document — code style, structure, naming, constants, tests, etc.
- Rename variables, functions, constants as needed to use meaningful names; no abbreviations
- Change file name or directory **only if truly necessary** to align with structure/naming rules
- Split large files into smaller focused files if appropriate
- Remove magic numbers or strings — replace with constants
- Add or update tests for changed behavior or new logic
- If external dependencies are affected, update all related code and ensure nothing breaks
- Remove dead code, unused variables, unnecessary comments
- Do not create separate `.md` files describing the refactor — explain in commit messages or chat
- Example commit:

```

Refactor authService login method

Renamed variables for clarity, removed magic numbers, added unit tests.

```

## Git Standards

- Stage only files related to your change — no unrelated changes
- Commit messages:
- Short (under 50 characters preferred)
- Clear, specific, present tense (e.g. `Add authService login logic`)
- Avoid generic messages like `update`, `misc changes`
- Body: optional, one short paragraph max if needed
- Example:

```

Add authService login logic

Implements basic login method and error handling.

```

- Prefer small, focused commits over catch-all commits

## Code Style

- Functional components + hooks; no class components
- `const` preferred; use `let` only if reassignment needed
- No leftover `console.log` in final code
- Prettier: 2-space indent, single quotes, trailing commas
- Functions: ideally 4–6 lines; split if longer
- Components: break into subcomponents if over 50 lines
- Use `StyleSheet.create` for styling
- No magic numbers or strings — define constants in `constants/` or locally if very specific
- Tests: Write tests for new utilities, services, hooks; target 80%+ coverage

## Testing

- **Framework**: Jest with jest-expo preset
- **Structure**:
- `utils/__tests__/`, `services/__tests__/`, `hooks/__tests__/`, `components/__tests__/`
- **File naming**: `fileName.test.ts` or `fileName.test.tsx`
- **Commands**:
- `npm test` – dev mode
- `npm run test:ci` – CI mode with coverage
- `npm run test:utils` / `test:services` / `test:hooks`
- `npm run test:coverage`
- **Coverage reports**: in `coverage/` (gitignored)
- **Docs**: see `docs/testing-guide.md`

## Terminal

- Use PowerShell syntax; `;` not `&&`
- Escape paths with special characters
- Example:
  ✅ `git add "app/(tabs)/index.tsx"`
  ✅ `cd "C:\Dev\Apps\Chords\V3\chordsV3"; npx tsc --noEmit --project .`
- Test commands:
  ✅ `npm test`
  ✅ `npm run test:coverage`
  ✅ `npm run test:utils`

## Architecture

- UI components stateless where possible — state via hooks, contexts, props
- Business logic in services/hooks — not in components

## Scope

Applies to all `.ts`, `.tsx`, `.md` files in this repo
