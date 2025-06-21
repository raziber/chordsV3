---
applyTo: "**/__tests__/**/*.test.ts, **/__tests__/**/*.test.tsx"
---

# Testing Instructions

## Framework

- Use **Jest** with the `jest-expo` preset.

## File Structure & Naming

- Each module type has its own `__tests__/` directory:
  - `utils/__tests__/` — unit tests for utility functions
  - `services/__tests__/` — tests for business logic, Firebase, APIs
  - `hooks/__tests__/` — tests for custom React hooks
  - `components/__tests__/` — component tests
- Name test files: `fileName.test.ts` or `fileName.test.tsx`
- Group related tests logically in the same file

## Writing Tests

- Follow AAA pattern: Arrange, Act, Assert
- Use `describe` blocks to group related tests
- Use descriptive `it` messages — make the scenario clear
- Test both positive and negative cases
- For components:
  - Use `@testing-library/react-native`
- For hooks:
  - Use `renderHook` from `@testing-library/react`
- For utilities:
  - Test pure functions directly
- For services:
  - Mock external dependencies (Firebase, AsyncStorage, APIs)
  - Test business logic without side effects
- Clean up mocks:
  - Use `beforeEach(() => jest.clearAllMocks())`
- Keep tests short and focused; no unnecessary duplication

## Example Templates

```typescript
// Utility test example
describe("buildSearchUrl", () => {
  it("should build correct URL with search term", () => {
    const result = buildSearchUrl("hello world", 1);
    expect(result).toBe("expected-url");
  });
});

// Service test example
jest.mock("@react-native-firebase/firestore");
describe("authService", () => {
  it("should call login method and return token", async () => {
    const result = await authService.login("test@example.com", "password123");
    expect(result).toBeDefined();
  });
});

// Hook test example
import { renderHook, act } from "@testing-library/react";
describe("useSomeHook", () => {
  it("should update state when action called", () => {
    const { result } = renderHook(() => useSomeHook());
    act(() => result.current.updateValue("new"));
    expect(result.current.value).toBe("new");
  });
});
```

## Test Commands

- Use the following test commands:

  - `npm test` — development watch mode
  - `npm run test:ci` — CI mode with coverage
  - `npm run test:utils`, `test:services`, `test:hooks` — target specific modules
  - `npm run test:coverage` — generate coverage reports

- Coverage reports are output to `coverage/` (should be gitignored)

## Commit Guidelines for Tests

- When adding tests:

  - Include them in the same commit as the feature if tightly coupled
  - Write clear commit messages like:

    ```
    Add tests for authService login method
    ```
