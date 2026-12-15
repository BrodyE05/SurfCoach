// src/services/api.ts
// Shared helper for calling the SurfCoach API. Other service files use this
// so URL handling, auth headers and error handling live in one place.

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// An error that carries the HTTP status, so callers can react to it.
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH',
  path: string,
  body?: unknown,
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  // Protected routes want: Authorization: Bearer <token>
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch only throws when the request never reached the server.
    throw new ApiError('Cannot reach the server. Check your connection.', 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    let message = 'Something went wrong. Try again.';
    if (typeof data?.detail === 'string') {
      message = data.detail; // errors the API raised itself
    } else if (response.status === 422) {
      message = 'Some of those values look invalid. Check them and try again.';
    }
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const get = <T>(path: string, token?: string) => request<T>('GET', path, undefined, token);
export const post = <T>(path: string, body: unknown, token?: string) => request<T>('POST', path, body, token);
export const put = <T>(path: string, body: unknown, token?: string) => request<T>('PUT', path, body, token);
export const patch = <T>(path: string, body: unknown, token?: string) => request<T>('PATCH', path, body, token);