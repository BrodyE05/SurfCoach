// src/services/api.ts
// Shared helper for calling the SurfCoach API. Other service files use this
// so URL handling and error handling live in exactly one place.

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// An error that carries the HTTP status, so screens can react to it if needed.
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function post<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    // fetch only throws when the request never reached the server.
    throw new ApiError('Cannot reach the server. Check your connection.', 0);
  }

  // The body may be empty or not JSON on some errors, so don't let that crash.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // FastAPI sends {"detail": "message"} for errors we raise ourselves.
    // For validation failures (422) detail is a list, so use a generic message.
    const message =
      typeof data?.detail === 'string' ? data.detail : 'Something went wrong. Try again.';
    throw new ApiError(message, response.status);
  }

  return data as T;
}