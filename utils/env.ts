import Constants from 'expo-constants';

// Type definitions for our environment variables
interface EnvironmentVariables {
  apiKey?: string;
  appEnv: string;
  openaiApiKey?: string;
  useAi?: boolean;
  // Add other variables as needed
}

// Function to get environment variables with TypeScript support
export const getEnv = (): EnvironmentVariables => {
  const expoConfig = Constants.expoConfig;
  
  if (!expoConfig?.extra) {
    console.warn('Environment variables not found in expo-constants');
    return { appEnv: 'development', useAi: false };
  }

  return expoConfig.extra as EnvironmentVariables;
};

// Export individual variables for convenience
export const ENV = {
  get apiKey() {
    return getEnv().apiKey;
  },
  get appEnv() {
    return getEnv().appEnv;
  },
  get openaiApiKey() {
    return getEnv().openaiApiKey;
  },
  get useAi() {
    return getEnv().useAi || false;
  },
  // Add getters for other variables as needed
};