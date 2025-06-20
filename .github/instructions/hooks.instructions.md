---
applyTo: "hooks/**/*.ts"
---

# Hook Instructions

- Place in `hooks/`
- Name: `useCamelCase.ts` (e.g. `useAuth.ts`)
- Proper TypeScript typing for parameters + return values
- Single responsibility per hook
- Functions short (4–6 lines ideally); use helpers if longer
- No side effects outside `useEffect`, `useLayoutEffect`, etc.
