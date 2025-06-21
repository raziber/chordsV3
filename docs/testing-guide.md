# Testing Guide

This document provides comprehensive guidance on testing in the React Native TypeScript app.

## Table of Contents

<details>
<summary>Testing Infrastructure</summary>

### Testing Infrastructure

</details>

<details>
<summary>Running Tests</summary>

### Running Tests

</details>

<details>
<summary>Writing Tests</summary>

### Writing Tests

</details>

<details>
<summary>Mocking</summary>

### Mocking

</details>

## Testing Infrastructure

### Core Technologies

- **Jest**: JavaScript testing framework
- **jest-expo**: Expo-specific Jest preset
- **@testing-library/react**: Testing utilities for React components
- **@testing-library/react-native**: Testing utilities for React Native components

### Configuration Files

- `jest.config.js`: Main Jest configuration
- `jest.setup.js`: Test environment setup and global mocks
- `package.json`: Test scripts and dependencies

### Directory Structure

```
project-root/
├── utils/__tests__/          # Unit tests for utilities
├── services/__tests__/       # Unit tests for services
├── hooks/__tests__/          # Unit tests for custom hooks
├── components/__tests__/     # Component tests (already exists)
└── coverage/                 # Coverage reports (generated)
```

## Running Tests

### Available Scripts

```powershell
# Run all tests in watch mode
npm test

# Run tests once (CI mode) with coverage
npm run test:ci

# Run specific test categories
npm run test:utils
npm run test:services
npm run test:hooks

# Generate coverage report
npm run test:coverage
```

### Running Specific Tests

```powershell
# Run a specific test file
npm test -- utils/__tests__/searchUtils.test.ts

# Run tests matching a pattern
npm test -- --testNamePattern="buildSearchUrl"

# Run tests in a specific directory
npm test -- utils/
```

## Writing Tests

### File Naming Conventions

- Test files: `*.test.ts` or `*.test.tsx`
- Location: `__tests__/` directory within each module folder
- Naming: Match the file being tested (e.g., `searchUtils.test.ts` for `searchUtils.ts`)

### Basic Test Structure

```typescript
/**
 * Tests for [module name]
 * Author: Razi Berg
 */

import { functionToTest } from "../moduleToTest";

describe("[Module/Function Name]", () => {
  it("should do something specific", () => {
    // Arrange
    const input = "test input";

    // Act
    const result = functionToTest(input);

    // Assert
    expect(result).toBe("expected output");
  });
});
```

### Testing Different Module Types

#### Utility Functions

```typescript
// Example from utils/__tests__/searchUtils.test.ts
import { buildSearchUrl } from "../searchUtils";

describe("buildSearchUrl", () => {
  it("should build correct URL with basic search term", () => {
    const result = buildSearchUrl("hello world", 1);
    const expected =
      "https://www.ultimate-guitar.com/search.php?search_type=title&page=1&value=hello%20world";

    expect(result).toBe(expected);
  });
});
```

#### Services (with mocking)

```typescript
import { someService } from "../someService";

// Mock external dependencies
jest.mock("@react-native-firebase/firestore", () => ({
  firestore: jest.fn(() => ({
    collection: jest.fn(() => ({
      doc: jest.fn(() => ({
        set: jest.fn(() => Promise.resolve()),
      })),
    })),
  })),
}));

describe("someService", () => {
  it("should handle async operations", async () => {
    const result = await someService.saveData({ id: "1" });
    expect(result).toBeDefined();
  });
});
```

#### Custom Hooks

```typescript
import { renderHook, act } from "@testing-library/react";
import { useSomeHook } from "../useSomeHook";

describe("useSomeHook", () => {
  it("should initialize with default values", () => {
    const { result } = renderHook(() => useSomeHook());

    expect(result.current.value).toBe(defaultValue);
  });

  it("should update state when action is called", () => {
    const { result } = renderHook(() => useSomeHook());

    act(() => {
      result.current.updateValue("new value");
    });

    expect(result.current.value).toBe("new value");
  });
});
```

#### React Components

```typescript
import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { MyComponent } from "../MyComponent";

describe("MyComponent", () => {
  it("should render correctly", () => {
    const { getByText } = render(<MyComponent title="Test" />);
    expect(getByText("Test")).toBeTruthy();
  });

  it("should handle press events", () => {
    const onPress = jest.fn();
    const { getByRole } = render(<MyComponent onPress={onPress} />);

    fireEvent.press(getByRole("button"));
    expect(onPress).toHaveBeenCalled();
  });
});
```

## Mocking

### Pre-configured Mocks (in jest.setup.js)

- `@react-native-async-storage/async-storage`
- `react-native-reanimated`
- `@react-native-firebase/app`
- `@react-native-firebase/auth`
- `@react-native-firebase/firestore`
- `expo-haptics`
- `expo-linking`

### Creating Custom Mocks

```typescript
// Mock a specific module
jest.mock("../someModule", () => ({
  someFunction: jest.fn(() => "mocked result"),
}));

// Mock with implementation
jest.mock("../apiService", () => ({
  fetchData: jest
    .fn()
    .mockImplementation(() => Promise.resolve({ data: "test" })),
}));

// Partial mock (keep some real functionality)
jest.mock("../utils", () => ({
  ...jest.requireActual("../utils"),
  specificFunction: jest.fn(),
}));
```

### Mock Guidelines

1. **Mock external dependencies**: APIs, Firebase, AsyncStorage
2. **Mock side effects**: File system, network requests, timers
3. **Don't mock what you're testing**: Test the actual implementation
4. **Use realistic mock data**: Match real data structures
5. **Clean up mocks**: Use `beforeEach(() => jest.clearAllMocks())`

## Best Practices

### Test Organization

- Group related tests using `describe` blocks
- Use descriptive test names that explain the scenario
- Follow AAA pattern: Arrange, Act, Assert
- Test both positive and negative cases

### Coverage Goals

- **Utils**: 100% (pure functions, easy to test)
- **Services**: 80%+ (focus on business logic)
- **Hooks**: 80%+ (focus on state management)
- **Components**: 70%+ (focus on user interactions)

### Common Patterns

```typescript
// Testing async functions
it("should handle async operations", async () => {
  const result = await asyncFunction();
  expect(result).toBeDefined();
});

// Testing error scenarios
it("should handle errors gracefully", async () => {
  mockFunction.mockRejectedValue(new Error("Test error"));

  await expect(serviceFunction()).rejects.toThrow("Test error");
});

// Testing state changes
it("should update state correctly", () => {
  const { result } = renderHook(() => useCustomHook());

  act(() => {
    result.current.updateState("new value");
  });

  expect(result.current.state).toBe("new value");
});
```

### Debugging Tests

```powershell
# Run tests in debug mode
npm test -- --detectOpenHandles --forceExit

# Run with verbose output
npm test -- --verbose

# Run a single test for debugging
npm test -- --testNamePattern="specific test name"
```

## Continuous Integration

The `test:ci` script is configured for CI environments:

```json
{
  "test:ci": "jest --coverage --watchAll=false"
}
```

This command:

- Runs all tests once (no watch mode)
- Generates coverage reports
- Exits after completion

## Coverage Reports

Coverage reports are generated in the `coverage/` directory:

- `coverage/lcov-report/index.html`: HTML coverage report
- `coverage/lcov.info`: LCOV format for CI tools
- Console output shows coverage summary

### Coverage Thresholds

Consider adding coverage thresholds to `jest.config.js`:

```javascript
coverageThreshold: {
  global: {
    branches: 70,
    functions: 80,
    lines: 80,
    statements: 80,
  },
  './utils/': {
    branches: 90,
    functions: 95,
    lines: 95,
    statements: 95,
  },
},
```

## Example Test Files

- **Utils**: `utils/__tests__/searchUtils.test.ts` - Complete utility function tests
- **Services**: `services/__tests__/example.test.ts` - Service testing template
- **Hooks**: `hooks/__tests__/example.test.ts` - Hook testing template

## Troubleshooting

### Common Issues

1. **Module resolution errors**: Check `moduleNameMapper` in jest.config.js
2. **React version conflicts**: Use `--legacy-peer-deps` for installations
3. **Mock not working**: Ensure mock is defined before import
4. **Async test timeouts**: Increase timeout or check for unresolved promises

### Getting Help

- Check Jest documentation: https://jestjs.io/docs/getting-started
- React Testing Library: https://testing-library.com/docs/react-testing-library/intro/
- React Native Testing Library: https://callstack.github.io/react-native-testing-library/
