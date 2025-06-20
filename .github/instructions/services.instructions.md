---
applyTo: "services/**/*.ts"
---

# Service Layer Instructions

- Place files in `services/`
- Name files: `feature_service.ts`
- Write services as pure logic — no UI code
- Use `const` for functions/variables unless reassignment is necessary
- Return properly typed results (use interfaces/types)
- Handle errors with `try/catch`
- Keep functions short (4–6 lines ideally); split logic if longer
