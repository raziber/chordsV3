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
  Use `kebab-case.md` naming (e.g. `architecture.md`, `services-guide.md`)  
  Organize docs by topic (e.g. `services-guide.md`, `hooks-guide.md`)  
  Inside each file, use clear headings to document specific services/hooks/contexts/components  
  Do not tie doc filenames directly to individual code file names

## File Naming

- Variables / functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Classes / components / contexts: `PascalCase`
- File names match primary export (e.g. `AuthContext.tsx` exports `AuthContext`)
- Env files: `.env`, `.env.example` in repo root

## Comments & Documentation Inside Code

- Every file should begin with a short comment explaining what the file is and what it does
- Example file header:

```ts
// This file defines the AuthContext for authentication state and actions.
// Author: Razi Berg
```

- Author should always be listed as: `Razi Berg`
- Each function should have a docstring _only if it adds clarity_ — if the function is simple and self-explanatory, skip the comment
- All comments should be short, clear, and to the point — avoid unnecessary verbosity

## Documentation

- Markdown files (`.md`) live in `docs/` for main docs
- Local `README.md` allowed in large folders for structure explanation
- Doc files use `kebab-case.md` naming
- Group related topics (e.g. all services in `services-guide.md`)
- For multi-topic files:

  - Add an index at the top linking to sections
  - Make each topic collapsible using `<details><summary>...</summary>...</details>`
  - Include a proper heading inside collapsible sections so anchors work

- Prefer linking between docs rather than duplicating content

## Code Style

- Functional components + hooks; no class components
- `const` preferred; use `let` only if reassignment needed
- No leftover `console.log` in final code (OK during debug)
- Prettier style: 2-space indent, single quotes, trailing commas
- Functions: ideally 4–6 lines; split if longer
- Components: break into subcomponents if over 50 lines
- Use `StyleSheet.create` for styling

## Architecture

- UI components stateless where possible — state via hooks, contexts, props
- Business logic in services or hooks — not in components

## Terminal

- Use PowerShell syntax

  - Use `;` instead of `&&` when concatenating commands (e.g. `adb kill-server; adb start-server`)

## Scope

Applies to all `.ts`, `.tsx`, `.md` files in this repo
