import { create, isAxiosError, type AxiosInstance } from 'axios';

import { env } from '@/config/env';
import { store } from '@/store';

type ApiClientOptions = {
  attachAuthToken?: boolean;
};

export function createApiClient(
  baseURL: string,
  options: ApiClientOptions = {},
): AxiosInstance {
  const client = create({
    baseURL,
    timeout: 10000,
    headers: {
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use(
    (config) => {
      if (options.attachAuthToken) {
        const token = store.getState().auth.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error: unknown) => Promise.reject(error),
  );

  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (isAxiosError<{ message?: string }>(error)) {
        if (error.code === 'ECONNABORTED') {
          return Promise.reject(new Error('Request timed out. Please try again.'));
        }

        if (!error.response) {
          return Promise.reject(new Error('Network error. Check your internet connection.'));
        }

        const rawMessage = error.response.data?.message;
        const serverMessage =
          typeof rawMessage === 'string' && rawMessage.trim().length > 0
            ? rawMessage.trim()
            : null;

        return Promise.reject(
          new Error(serverMessage ?? `Request failed (status ${error.response.status})`),
        );
      }

      return Promise.reject(
        error instanceof Error ? error : new Error('Unexpected network error'),
      );
    },
  );

  return client;
}

export const dummyJsonClient = createApiClient(env.dummyJsonBaseUrl);
export const openFoodFactsClient = createApiClient(env.openFoodFactsBaseUrl);
