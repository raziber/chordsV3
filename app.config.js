// app.config.js
import 'dotenv/config';
import appJson from './app.json';

export default () => {
  return {
    expo: {
      ...appJson.expo,
      extra: {
        openaiApiKey: process.env.OPENAI_API_KEY,
        useAi: process.env.USE_AI === 'true',
        appEnv: process.env.APP_ENV || 'development',
        // Add other variables as needed
      },
    },
  };
};