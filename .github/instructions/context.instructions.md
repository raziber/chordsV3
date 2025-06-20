---
applyTo: "contexts/**/*Context.tsx"
---

# Context Instructions

- Place files in `contexts/`
- Name files: `FeatureContext.tsx`
- Use `createContext` + `useContext` with strict TypeScript typing
- Provide default values when appropriate to avoid unnecessary `undefined` checks — document when a value is required
- Split contexts if they mix unrelated responsibilities
