# Copilot Global Instructions

This is a React Native TypeScript app. Follow these conventions:

## Structure

- Components: `PascalCase.tsx` (e.g. `LoginScreen.tsx`, `Button.tsx`)
- Contexts: `PascalCaseContext.tsx` (e.g. `AuthContext.tsx`, `ThemeContext.tsx`)
- Hooks: `useCamelCase.ts` (e.g. `useAuth.ts`)
- Services: `camelCaseService.ts` (e.g. `authService.ts`, `dataService.ts`)
- Components in: `components/`
- Contexts in: `contexts/`
- Hooks in: `hooks/`
- Services in: `services/`
- Documentation files in: `docs/`
- Documentation file format: `.md` (Markdown)

## Documentation conventions

- All project documentation lives in the `docs/` directory
- Each major part (components, services, contexts, hooks, architecture) has its own `.md` file
- Optionally, add local `README.md` files in folders that are large or complex
- Markdown files follow clean structure:
  - Clear, short sections (max ~6 lines per section)
  - Consistent headings
  - Fenced code blocks for examples
  - Use bullet lists where appropriate
  - Prefer linking to related docs rather than duplicating content

## Naming Conventions

- Variables/functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Classes/components/contexts: `PascalCase`
- File names match the export inside (e.g. `AuthContext.tsx` exports `AuthContext`)

## Code Style

- Use functional components + hooks — no class components
- Use `const` unless reassignment is necessary
- No leftover `console.log` in final code (OK for temporary debug use)
- Prettier style: 2-space indent, single quotes, trailing commas
- Functions short (4–6 lines ideally); split longer logic
- Components: break into subcomponents if over 50 lines
- Use `StyleSheet.create` for styling

## Architecture

- UI components stateless where possible; state in hooks, contexts, or passed via props
- Business logic in services or hooks — not in components

## Scope

Applies to all `.ts`, `.tsx`, and `.md` files in this repo
