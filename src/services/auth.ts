// src/services/auth.ts
// All account-related network calls live here. Screens call these functions
// and never touch fetch directly.

import { post } from './api';

// What the app keeps after a successful signup or login.
export interface AuthResult {
  userId: string;
  token: string;
}

// What the API sends back (snake_case, as FastAPI returns it).
interface AuthResponse {
  user_id: string;
  email: string;
  access_token: string;
  token_type: string;
}

// Convert it into the shape the rest of the app uses.
function toAuthResult(r: AuthResponse): AuthResult {
  return { userId: r.user_id, token: r.access_token };
}

// POST /auth/signup
export async function signup(email: string, password: string, name: string): Promise<AuthResult> {
  return toAuthResult(await post<AuthResponse>('/auth/signup', { email, password, name }));
}

// POST /auth/login
export async function login(email: string, password: string): Promise<AuthResult> {
  return toAuthResult(await post<AuthResponse>('/auth/login', { email, password }));
}

// POST /auth/forgot-password. The API emails a 6-digit code. It answers the
// same way whether or not the email has an account, so this never reveals
// which emails do.
export async function requestPasswordReset(email: string): Promise<void> {
  await post<unknown>('/auth/forgot-password', { email });
}

// POST /auth/reset-password. Sets the new password if the code is right.
export async function resetPassword(
  email: string,
  code: string,
  newPassword: string,
): Promise<void> {
  await post<void>('/auth/reset-password', { email, code, new_password: newPassword });
}