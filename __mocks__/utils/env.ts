// Mock for utils/env.ts

// Define the mockable environment variables
const mockEnv = {
  apiKey: 'test-api-key',
  appEnv: 'test',
  openaiApiKey: 'test-openai-key',
  useAi: false,
};

// Mock the getEnv function
export const getEnv = jest.fn(() => mockEnv);

// Mock the ENV object with getters
export const ENV = {
  get apiKey() {
    return mockEnv.apiKey;
  },
  get appEnv() {
    return mockEnv.appEnv;
  },
  get openaiApiKey() {
    return mockEnv.openaiApiKey;
  },
  get useAi() {
    return mockEnv.useAi;
  },
};

// Helper function to allow tests to modify mock environment values
export const __setMockEnv = (key: string, value: any) => {
  (mockEnv as any)[key] = value;
};