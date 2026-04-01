import { config } from '../config';
import { logger } from '../utils/logger';

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}

async function fetchApi<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const url = `${config.apiBaseUrl}${endpoint}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  logger.log(`Calling API: ${url}`);

  try {
    const response = await fetch(url, {
      ...options,
      headers: defaultHeaders,
    });

    logger.log(`API Response Status: ${response.status}`);

    if (!response.ok) {
      let errorMessage = `HTTP Error ${response.status}`;

      try {
        const errorData = await response.json() as { error?: string; message?: string };
        if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch {
        // Ignore parse error
      }

      throw new Error(errorMessage);
    }

    const data = (await response.json()) as T;
    logger.log('API Success Response:', data);
    return data;
  } catch (error) {
    logger.error('API Error:', error);

    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('通信エラーが発生しました。電波の良い環境で再度お試しください。');
    }

    throw error;
  }
}

export async function postJson<T>(endpoint: string, body: unknown): Promise<T> {
  return fetchApi<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
