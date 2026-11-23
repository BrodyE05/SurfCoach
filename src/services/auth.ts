// src/services/auth.ts
// All account-related network calls live here. Screens call these functions
// and never touch fetch directly. For now signup() is a STUB: it fakes the
// server so we can build and test the Signup screen before the backend exists.
// Later only the body of this function changes; its signature stays the same,
// so SignupScreen won't need to change.

// The shape of a successful signup. Matches the planned API response
// (user_id and access_token), converted to camelCase for the app.
export interface AuthResult {
    userId: string;
    token: string;
  }
  
  // Pauses for `ms` milliseconds. setTimeout takes a callback and returns
  // nothing, so we wrap it in a Promise that resolves when the timer fires.
  // That lets us write `await sleep(500)` like a real network wait.
  function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  
  // async functions always return a Promise. Throwing inside one makes the
  // Promise reject, which is what the screen's try/catch will catch.
  export async function signup(email: string, password: string): Promise<AuthResult> {
    await sleep(500); // pretend the server is thinking
  
    // Emails are case-insensitive, so compare lowercase (the backend will too).
    if (email.trim().toLowerCase() === 'taken@test.com') {
      // Simulates the backend's 409 "email already exists" response.
      throw new Error('Email already in use');
    }
  
    // Fake success. The real backend will return a real UUID and a signed JWT.
    // `password` is unused for now; the real version sends it over HTTPS.
    return { userId: 'fake-user-id', token: 'fake-token' };
  }

  // STUB login. Succeeds only for taken@test.com / password123 so you can test
// both the success and error paths. The real version will POST /auth/login.
export async function login(email: string, password: string): Promise<AuthResult> {
    await sleep(500);
    if (email.trim().toLowerCase() === 'taken@test.com' && password === 'password123') {
      return { userId: 'fake-user-id', token: 'fake-token' };
    }
    // Same message for "no such email" and "wrong password" on purpose:
    // telling them apart lets attackers discover which emails have accounts.
    throw new Error('Incorrect email or password');
  }
  
  // STUB password reset request. It always "succeeds", for the same reason:
  // the response must not reveal whether an account exists for that email.
  export async function requestPasswordReset(email: string): Promise<void> {
    await sleep(500);
  }