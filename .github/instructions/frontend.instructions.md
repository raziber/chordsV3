---
applyTo: "components/**/*.tsx"
---

# Frontend (UI) Instructions

- Use functional components + hooks; no class components
- Name files using `PascalCase.tsx` (e.g., `LoginScreen.tsx`, `Button.tsx`)
- Props fully typed — no implicit `any`
- Components stateless where possible; data flows via props
- State belongs in hooks, contexts, or parents — not inside random components
- Break components into subcomponents if over 50 lines
- Put `StyleSheet.create` at the bottom of the file
- Organize file sections clearly:
  - Imports
  - Types/interfaces
  - Constants/config (if needed)
  - The main component:
    - Hooks (if any)
    - Handlers (event functions, logic)
    - Render (JSX)
  - Styles (at the bottom)
  - Export (if not inline)
- Use `StyleSheet.create` for styling — no inline styles unless absolutely necessary
- Avoid business logic inside components; use services or utils
- Prefer named exports (unless there's a good reason for default)
- No magic numbers or strings — use constants where reasonable
- DO NOT insert `{" "}` or empty text nodes **outside** of `<Text>` components — this causes warnings and breaks layout - NEVER DO THIS
- Use `{" "}` inside `<Text>` **only when truly needed** for inline spacing — prefer `margin`, `padding`, `gap`, or proper JSX structure for layout spacing
- Best practice for handlers and effects:
  - Keep effects + handlers inside the component when they directly deal with local state, refs, or UI behavior, and are small and focused.
  - Extract to a service or custom hook when the logic contains business logic, unrelated side effects, or exceeds ~8-10 lines of work, or when you want testability and reuse.
- Comment sections clearly with distinct headers (e.g. `// ======================= Hooks =======================`)

---

# Example

```tsx
// ======================= Imports =======================
import React, { useState } from "react";
import { View, Text, Button, StyleSheet } from "react-native";

// ======================= Types =======================
interface CounterScreenProps {
  initialCount?: number;
}

// ======================= Component =======================
export function CounterScreen({ initialCount = 0 }: CounterScreenProps) {
  // ======================= Hooks =======================
  const [count, setCount] = useState(initialCount);

  // ======================= Handlers =======================
  const handleIncrement = () => setCount((prev) => prev + 1);

  // ======================= Render =======================
  return (
    <View style={styles.container}>
      <Text style={styles.countText}>Count: {count}</Text>
      <Button title="Increment" onPress={handleIncrement} />
    </View>
  );
}

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  countText: {
    fontSize: 24,
    marginBottom: 12,
  },
});
```
