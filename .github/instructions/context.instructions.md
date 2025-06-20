---
applyTo: "contexts/**/*.tsx"
---

# Context Instructions

- Place in `contexts/`
- Name: `PascalCase.tsx` (e.g. `AuthContext.tsx`)
- Use `createContext` + `useContext` with strict TypeScript typing
- Provide default values when appropriate; document if value is required
- Split contexts if they mix responsibilities
