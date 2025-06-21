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
- Constants: `camelCase.ts` or `UPPER_SNAKE_CASE.ts` as appropriate  
  Located in: `constants/`  
  Example files: `colors.ts`, `spacing.ts`, `STRINGS.ts`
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
  **Docs directory is for project-level documentation only** — architecture, services guide, hooks guide, setup instructions.  
  ❗ Do **not** put logs, refactor summaries, update reports, or auto-generated change notes in `docs/`.  
  ❗ If you refactor or update code, explain what was done **in the chat or commit message — no `.md` files needed for this.**
  Use `kebab-case.md` naming (e.g. `architecture.md`, `services-guide.md`)  
  Organize docs by topic — do not tie filenames directly to specific code files.
- Sandbox:  
  Located in: `sandbox/`  
  Used for random testing scripts and experiments
- **Index files (`index.ts`)**:  
  We do not use `index.ts` files in folders like `components/`, `hooks/`, `services/`, `utils/`, `constants/` — each file is imported directly for clarity.  
  If in the future we group by feature (e.g. `features/profile/`), an `index.ts` may be used to simplify that feature's API.

## File Naming

- Variables / functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Classes / components / contexts: `PascalCase`
- File names match primary export (e.g. `AuthContext.tsx` exports `AuthContext`)
- Constants files named for their content (e.g. `colors.ts`, `spacing.ts`, `STRINGS.ts`)
- Env files: `.env`, `.env.example` in repo root

## Comments & Documentation Inside Code

- Every file should begin with a short comment explaining what the file is and what it does
- Include author line: `Author: Razi Berg`
- Each function should have a docstring _only if it adds clarity_ — skip for simple, self-explanatory functions
- Comments should be short, clear, and to the point — no unnecessary verbosity
- Comment sections clearly with distinct headers (e.g. `// ======================= Handlers =======================`)

## Documentation

- Markdown files (`.md`) live in `docs/` for project-level documentation (e.g. architecture, guides, setup)
- Local `README.md` allowed in large folders for structure explanation
- Group related topics in guides (e.g. all services in `services-guide.md`)
- For multi-topic files:
- Add an index at the top linking to sections
- Make each topic collapsible using `<details><summary>...</summary>...</details>`
- Include a proper heading inside collapsible sections so anchors work
- Prefer linking between docs rather than duplicating content
- **No auto-generated refactor or update `.md` files — report what you changed in the chat or commit message instead**
- **Documentation integration:**
- When creating a new service, add an entry to `docs/services-guide.md`
- When creating a new hook, add an entry to `docs/hooks-guide.md`
- When creating a new context, add an entry to `docs/contexts-guide.md`
- When creating a new component, add an entry to `docs/components-guide.md` (if maintained)
- Each entry should include the file name, short description, and example usage if appropriate

## Git Standards

- When adding to Git (`git add`), only stage files that are directly part of what you just updated — do not add unrelated changes
- Write commit messages that are:
- Short (ideally under 50 characters for the subject line)
- Clear and specific (e.g. `Add authService login logic`, `Fix button style`, `Update docs for hooks`)
- In present tense (e.g. `Add`, `Fix`, `Update`, not `Added`, `Fixed`, `Updated`)
- Avoid generic messages like `misc changes` or `update`
- Optionally, add a body (one paragraph max) if additional context is truly needed
- Example commit message:

```

Add authService login logic

Implements basic login method and error handling.

```

- Prefer small, focused commits over large, catch-all commits

## Code Style

- Functional components + hooks; no class components
- `const` preferred; use `let` only if reassignment needed
- No leftover `console.log` in final code (OK during debug)
- Prettier style: 2-space indent, single quotes, trailing commas
- Functions: ideally 4–6 lines; split if longer
- Components: break into subcomponents if over 50 lines
- Use `StyleSheet.create` for styling
- **No magic numbers or strings in code — define constants in a `constants/` file or locally within the file if very specific**
- **Tests**: Write tests for new utilities, services, and hooks; aim for 80%+ coverage on business logic

## Testing

- **Framework**: Jest with jest-expo preset
- **Structure**: Each module type has its own `__tests__/` directory
- `utils/__tests__/` – Unit tests for utility functions
- `services/__tests__/` – Tests for business logic and Firebase operations
- `hooks/__tests__/` – Tests for custom React hooks
- `components/__tests__/` – Component tests (already exists)
- **File naming**: `fileName.test.ts` or `fileName.test.tsx`
- **Test commands**:
- `npm test` – Watch mode for development
- `npm run test:ci` – CI mode with coverage
- `npm run test:utils` / `test:services` / `test:hooks` – Test specific modules
- `npm run test:coverage` – Generate coverage reports
- **Coverage reports**: Generated in `coverage/` directory (gitignored)
- **Documentation**: Complete testing guide in `docs/testing-guide.md`

## Terminal

- Use PowerShell syntax in all generated or suggested commands
- Use `;` (semicolon) instead of `&&` when chaining commands
- Example:
  ✅ `cd "C:\Dev\Apps\Chords\V3\chordsV3"; npx tsc --noEmit --project .`
  ❌ Do not use: `cd "C:\Dev\Apps\Chords\V3\chordsV3" && npx tsc --noEmit --project .`
- Always escape paths or arguments that include special characters like parentheses or spaces (e.g. `app/(tabs)/search.tsx` → `"app/(tabs)/search.tsx"`)
- Testing commands:
  ✅ `npm test`  
  ✅ `npm run test:coverage`  
  ✅ `npm run test:utils`

## Architecture

- UI components stateless where possible — state via hooks, contexts, props
- Business logic in services or hooks — not in components

## Scope

Applies to all `.ts`, `.tsx`, `.md` files in this repo
