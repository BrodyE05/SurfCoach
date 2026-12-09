// src/services/auth.ts
// All account-related network calls live here. Screens call these functions
// and never touch fetch directly. For now signup() is a STUB: it fakes the
// server so we can build and test the Signup screen before the backend exists.
// Later only the body of this function changes; its signature stays the same,
// so SignupScreen won't need to change.
import { post } from './api';
// The shape of a successful signup. Matches the planned API response
// (user_id and access_token), converted to camelCase for the app.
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

  // Pauses for `ms` milliseconds. setTimeout takes a callback and returns
  // nothing, so we wrap it in a Promise that resolves when the timer fires.
  // That lets us write `await sleep(500)` like a real network wait.
  function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  
  // POST /auth/signup
  export async function signup(email: string, password: string): Promise<AuthResult> {
    return toAuthResult(await post<AuthResponse>('/auth/signup', { email, password }));
  }
  
  // POST /auth/login
  export async function login(email: string, password: string): Promise<AuthResult> {
    return toAuthResult(await post<AuthResponse>('/auth/login', { email, password }));
  }
  
  
  // STUB password reset request. It always "succeeds", for the same reason:
  // the response must not reveal whether an account exists for that email.
  export async function requestPasswordReset(email: string): Promise<void> {
    await sleep(500);
  }