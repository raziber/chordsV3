# Copilot Global Instructions

This is a React Native TypeScript app. Follow these conventions:

## Structure

- Components in: `components/`
- Services in: `services/`
- Contexts in: `contexts/`
- Hooks in: `hooks/`
- File naming:
  - Services: `feature_service.ts`
  - Contexts: `FeatureContext.tsx`
  - Components: `FeatureComponent.tsx`
  - Hooks: `useFeature.ts`

## Naming Conventions

- Variables/functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Classes/components: `PascalCase`
- File names: match the above conventions

## Code Style

- Use **functional components + hooks**. Do not use class components.
- Use `const` unless reassignment is necessary.
- No leftover `console.log` in final code (OK for temporary debug use).
- Prettier style: 2-space indent, single quotes, trailing commas.
- Keep functions short (4–6 lines ideally).
- Break components into subcomponents if over 50 lines.
- Use `StyleSheet.create` for styling.

## Architecture

- UI components stateless where possible; state lives in hooks, contexts, or passed via props.
- Business logic goes in services or hooks — not UI components.

## Scope

Applies to all `.ts`, `.tsx` files in this repo.
