/**
 * Jest setup for React Native TypeScript app
 * Author: Razi Berg
 */

import "react-native-gesture-handler/jestSetup";

// Ensure required environment variables exist for tests without
// overriding any provided value
process.env.EXPO_PUBLIC_LASTFM_API_KEY ??= "test-lastfm-key";

// Mock AsyncStorage
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

// Mock react-native-reanimated
jest.mock("react-native-reanimated", () => {
  const Reanimated = require("react-native-reanimated/mock");
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock system navigation bar
jest.mock("react-native-system-navigation-bar", () => ({
  setNavigationColor: jest.fn(),
  setNavigationBarDividerColor: jest.fn(),
  setNavigationBarContrastEnforced: jest.fn(),
  setFitsSystemWindows: jest.fn(),
}));

// Mock Firebase modules
jest.mock("@react-native-firebase/app", () => ({
  firebase: {
    app: () => ({
      database: () => ({
        ref: jest.fn(() => ({
          on: jest.fn(),
          off: jest.fn(),
          once: jest.fn(() => Promise.resolve()),
        })),
      }),
    }),
  },
}));

jest.mock("@react-native-firebase/auth", () => ({
  auth: jest.fn(() => ({
    signInWithEmailAndPassword: jest.fn(() => Promise.resolve()),
    signOut: jest.fn(() => Promise.resolve()),
    onAuthStateChanged: jest.fn(),
    currentUser: null,
  })),
}));

jest.mock("@react-native-firebase/firestore", () => {
  const collection = jest.fn(() => ({
    doc: jest.fn(() => ({
      set: jest.fn(() => Promise.resolve()),
      get: jest.fn(() => Promise.resolve()),
      update: jest.fn(() => Promise.resolve()),
      delete: jest.fn(() => Promise.resolve()),
    })),
    add: jest.fn(() => Promise.resolve()),
    get: jest.fn(() => Promise.resolve()),
  }));
  return {
    getFirestore: jest.fn(() => ({})),
    collection,
    doc: jest.fn(() => ({})),
    setDoc: jest.fn(() => Promise.resolve()),
    getDoc: jest.fn(() => Promise.resolve({ exists: () => false, data: () => ({}) })),
    updateDoc: jest.fn(() => Promise.resolve()),
    deleteDoc: jest.fn(() => Promise.resolve()),
    getDocs: jest.fn(() => Promise.resolve([])),
    query: jest.fn(),
    where: jest.fn(),
    orderBy: jest.fn(),
    limit: jest.fn(),
    serverTimestamp: jest.fn(() => new Date()),
    arrayUnion: jest.fn(),
    arrayRemove: jest.fn(),
    Timestamp: { fromDate: jest.fn(), now: jest.fn() },
  };
});

// Mock Google Sign-In
jest.mock("@react-native-google-signin/google-signin", () => ({
  GoogleSignin: {
    hasPlayServices: jest.fn(),
    signIn: jest.fn(),
    getTokens: jest.fn(async () => ({ idToken: "", accessToken: "" })),
    signOut: jest.fn(),
    getCurrentUser: jest.fn(),
  },
  GoogleSigninButton: jest.fn(),
  statusCodes: {},
}));

// Mock expo modules
jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
}));

jest.mock("expo-linking", () => ({
  openURL: jest.fn(),
}));

// Silence the warning about React 18 test environment and expected console output
const originalError = console.error;
const originalWarn = console.warn;
const originalLog = console.log;

beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === "string" &&
      (args[0].includes("Warning: ReactDOM.render is no longer supported") ||
        args[0].includes(
          "An update to Root inside a test was not wrapped in act"
        ))
    ) {
      return;
    }
    return originalError.call(console, ...args);
  };

  // Suppress expected console warnings/logs during tests
  console.warn = (...args) => {
    if (
      typeof args[0] === "string" &&
      (args[0].includes("No JSON data found in response") ||
        args[0].includes("Results from page"))
    ) {
      return;
    }
    return originalWarn.call(console, ...args);
  };

  console.log = (...args) => {
    if (
      typeof args[0] === "string" &&
      args[0].includes("No data-content attribute found in HTML")
    ) {
      return;
    }
    return originalLog.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
  console.log = originalLog;
});

// Global test setup
beforeEach(() => {
  jest.clearAllMocks();
});
