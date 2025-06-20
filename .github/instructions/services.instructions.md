---
applyTo: "services/**/*Service.ts"
---

# Service Layer Instructions

- Place in `services/`
- Name: `camelCaseService.ts` (e.g. `authService.ts`, `dataService.ts`)
- Write services as pure logic — no UI code
- Use `const` for functions/variables unless reassignment is necessary
- Return properly typed results (use interfaces/types)
- Handle errors with `try/catch`
- Functions short (4–6 lines ideally); split longer logic
