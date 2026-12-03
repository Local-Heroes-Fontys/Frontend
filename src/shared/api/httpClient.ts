import { API_BASE_URL } from '../config/env';
import { ApiError, NetworkError } from './ApiError';
import type { ApiErrorBody } from './types';
import { getToken, setToken } from './tokenStore';

// The one place that talks HTTP. Feature `api.ts` files call these helpers and never use fetch
// themselves, so the token, the error format and the base URL are handled the same way everywhere.

type QueryValue = string | number | boolean | undefined | null;
export type Query = Record<string, QueryValue>;

interface RequestOptions {
  query?: Query;
  body?: unknown;
}

async function request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch (error) {
    // fetch only rejects when there is no response at all.
    throw new NetworkError(error);
  }

  if (!response.ok) {
    // An expired or revoked login: forget it, so the app shows the logged-out state.
    if (response.status === 401 && token) setToken(null);
    throw await toApiError(response);
  }
  // 204 No Content (deletes, password change) has no body.
  return (response.status === 204 ? undefined : await response.json()) as T;
}

function buildUrl(path: string, query: Query = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    // Empty filters are left out, so `?sportId=` never reaches the Backend.
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const search = params.toString();
  return `${API_BASE_URL}${path}${search ? `?${search}` : ''}`;
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const { error } = (await response.json()) as ApiErrorBody;
    return new ApiError(response.status, error.message, error.details);
  } catch {
    return new ApiError(response.status, response.statusText || 'Request failed');
  }
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, { query }),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, { body }),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, { body }),
  delete: (path: string) => request<void>('DELETE', path),
};
