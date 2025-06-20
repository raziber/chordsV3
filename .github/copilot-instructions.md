# Copilot Global Instructions

This is a React Native TypeScript app. Follow these conventions:

## Structure

- Components: `PascalCase.tsx` (e.g. `LoginScreen.tsx`, `Button.tsx`)
- Contexts: `PascalCase.tsx` (e.g. `AuthContext.tsx`)
- Hooks: `useCamelCase.ts` (e.g. `useAuth.ts`)
- Services: `camelCase.ts` (e.g. `authService.ts`)
- Components in: `components/`
- Contexts in: `contexts/`
- Hooks in: `hooks/`
- Services in: `services/`

## Naming Conventions

- Variables/functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Classes/components/contexts: `PascalCase`
- File names match the export inside (e.g. `MyComponent.tsx` exports `MyComponent`)

## Code Style

- Use functional components + hooks — do not use class components
- Use `const` unless reassignment is required
- No leftover `console.log` in final code (OK for temporary debug use)
- Prettier style: 2-space indent, single quotes, trailing commas
- Functions: keep short (4–6 lines ideally); split longer logic
- Components: break into subcomponents if over 50 lines
- Use `StyleSheet.create` for styling

## Architecture

- UI components stateless where possible; state in hooks, contexts, or passed via props
- Business logic in services or hooks, not in components

## Scope

Applies to all `.ts`, `.tsx` files in this repo
