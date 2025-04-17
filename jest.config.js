module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react',
        },
      },
    ],
  },
  testMatch: [
    '**/lib/search/parsing/song/__tests__/**/*.test.ts',
    '**/lib/search/parsing/song/**/__tests__/**/*.test.ts',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    // Mock Expo modules that cause issues with Jest
    'expo-constants': '<rootDir>/__mocks__/expo-constants.js',
  },
  collectCoverageFrom: [
    'lib/search/parsing/song/**/*.{ts,tsx}',
    '!**/node_modules/**',
    '!**/vendor/**',
  ],
};
