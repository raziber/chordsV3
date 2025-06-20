---
applyTo: "hooks/**/*.ts"
---

# Hook Instructions

- Place files in `hooks/`
- Name files: `useFeature.ts`
- Use proper TypeScript typing for parameters and return values
- Keep hooks focused — single responsibility per hook
- Keep hook functions short (4–6 lines ideally); split internal logic into helpers if longer
- No side effects outside of `useEffect`, `useLayoutEffect`, etc.
