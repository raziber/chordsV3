---
applyTo: "contexts/**/*Context.tsx"
---

# Context Instructions

- Place in `contexts/`
- Name: `PascalCaseContext.tsx` (e.g. `AuthContext.tsx`, `ThemeContext.tsx`)
- Use `createContext` + `useContext` with strict TypeScript typing
- Provide default values when appropriate; document if value is required
- Split contexts if they mix responsibilities
