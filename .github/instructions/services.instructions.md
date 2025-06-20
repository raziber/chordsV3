---
applyTo: "services/**/*Service.ts"
---

# Service Layer Instructions

- Place in `services/`
- Name files using `camelCaseService.ts` (e.g., `authService.ts`, `dataService.ts`)
- Write pure logic — no UI code, no hooks, no side effects like `console.log` (except for errors or debugging if needed)
- Use `const` for functions and variables unless reassignment is required
- Return properly typed results (use interfaces/types for clarity)
- Handle errors with `try/catch`; return or throw meaningful errors
- Functions should be short (4–6 lines ideally); break up complex logic into helpers
- Organize file sections clearly:
  - Imports
  - Types/interfaces (if returning complex data)
  - Constants/config (e.g., API URLs)
  - Service functions
  - Exports (if not inline)
- Comment sections clearly with distinct headers (e.g. `// ======================= Service Functions =======================`)
- No magic numbers/strings — define constants where appropriate
- Prefer named exports unless there's a clear reason for default

---

# Example

```ts
// ======================= Imports =======================
import { API_URL } from "@/config/constants";

// ======================= Types =======================
interface UserData {
  id: string;
  name: string;
}

// ======================= Service Functions =======================
const fetchUserData = async (userId: string): Promise<UserData> => {
  try {
    const response = await fetch(`${API_URL}/users/${userId}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw new Error(
      `fetchUserData failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

// ======================= Exports =======================
export const userService = {
  fetchUserData,
};
```
