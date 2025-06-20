---
applyTo: "hooks/**/*.ts"
---

# Hook Instructions

- Place in `hooks/`
- Name files using `useCamelCase.ts` (e.g., `useAuth.ts`, `useFetchData.ts`)
- Use proper TypeScript typing for parameters + return values
- One responsibility per hook — no mixing unrelated logic
- Functions should be short (4–6 lines ideally); extract helpers for longer logic
- No side effects outside of `useEffect`, `useLayoutEffect`, etc.
- No UI code — hooks provide data, state, or logic only
- Organize file sections clearly:
  - Imports
  - Types/interfaces (for params + return type)
  - The main hook function:
    - Internal helpers (if any)
  - Export (if not inline)
- Comment sections clearly with distinct headers (e.g. `// ======================= Hook =======================`)
- Avoid magic numbers/strings — define constants where appropriate
- Prefer named exports unless there’s a clear reason for default

---

# Example

```ts
// ======================= Imports =======================
import { useState, useCallback } from "react";

// ======================= Types =======================
interface UseCounterReturn {
  count: number;
  increment: () => void;
  reset: () => void;
}

// ======================= Hook =======================
export function useCounter(): UseCounterReturn {
  const [count, setCount] = useState(0);

  const increment = useCallback(() => setCount((prev) => prev + 1), []);
  const reset = useCallback(() => setCount(0), []);

  return { count, increment, reset };
}
```
