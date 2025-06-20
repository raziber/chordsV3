---
applyTo: "components/**/*.tsx"
---

# Frontend (UI) Instructions

- Use functional components + hooks; no class components
- Name: `PascalCase.tsx` (e.g. `LoginScreen.tsx`, `Button.tsx`)
- Props fully typed — no implicit `any`
- Components stateless where possible; data via props
- State belongs in hooks, contexts, or parents
- Break components into subcomponents if over 50 lines
- Use `StyleSheet.create` for styling
