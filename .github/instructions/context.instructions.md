---
applyTo: "contexts/**/*Context.tsx"
---

# Context Instructions

- Place in `contexts/`
- Name files using `PascalCaseContext.tsx` (e.g., `AuthContext.tsx`, `ThemeContext.tsx`)
- Use `createContext` + `useContext` with strict TypeScript typing
- Provide default values when appropriate; document if value is required
- Split contexts if they mix responsibilities — no dumping unrelated state in one context
- Put `StyleSheet.create` in UI files; context files do not contain styles
- Organize file sections clearly:
  - Imports
  - Types/interfaces for context value and provider props
  - Create the context
  - Provider component:
    - Hooks (if any)
    - Handlers (if any)
    - Return (JSX)
  - useContext helper (if used)
  - Exports
- Comment sections clearly with distinct headers (e.g. `// ======================= Provider Component =======================`)
- Avoid business logic in context files — they manage state and provide values; logic belongs in services
- Prefer named exports (unless there's a clear reason for default)
- No magic strings — define constants if values are reused

---

# Example

```tsx
// ======================= Imports =======================
import React, { createContext, useContext, useState, ReactNode } from "react";

// ======================= Types =======================
interface AuthContextValue {
  user: string | null;
  login: (username: string) => void;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

// ======================= Create Context =======================
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ======================= Provider Component =======================
export function AuthContextProvider({ children }: AuthProviderProps) {
  // ======================= Hooks =======================
  const [user, setUser] = useState<string | null>(null);

  // ======================= Handlers =======================
  const login = (username: string) => setUser(username);
  const logout = () => setUser(null);

  // ======================= Render =======================
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ======================= useContext Helper =======================
export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(
      "useAuthContext must be used within an AuthContextProvider"
    );
  }
  return context;
}
```
