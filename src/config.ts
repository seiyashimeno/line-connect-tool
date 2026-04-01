export interface Config {
  liffId: string;
  apiBaseUrl: string;
  debug: boolean;
  isProduction: boolean;
}

function validateConfig(): Config {
  const liffId = import.meta.env.VITE_LIFF_ID;
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
  const debug = import.meta.env.VITE_DEBUG === 'true';
  const isProduction = import.meta.env.PROD;

  if (!liffId || liffId.includes('[')) {
    throw new Error('VITE_LIFF_ID is not configured. Please set it in .env.local');
  }

  if (!apiBaseUrl) {
    throw new Error('VITE_API_BASE_URL is not configured.');
  }

  return {
    liffId,
    apiBaseUrl,
    debug,
    isProduction,
  };
}

export const config = validateConfig();
