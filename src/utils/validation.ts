// Shared checks for signup and account changes. The password rules match
// the API: ASCII letters, a digit, and one character from string.punctuation.

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_HINT =
  '8 or more characters with an uppercase letter, a lowercase letter, a number and a symbol.';

// Same characters as Python's string.punctuation.
const HAS_SYMBOL = /[!-\/:-@\[-`{-~]/;

export function passwordProblem(password: string): string | null {
  if (password.length < 8) return 'Use 8 or more characters.';
  if (password.length > 128) return 'Use 128 characters or fewer.';
  if (!/[A-Z]/.test(password)) return 'Add an uppercase letter to your password.';
  if (!/[a-z]/.test(password)) return 'Add a lowercase letter to your password.';
  if (!/[0-9]/.test(password)) return 'Add a number to your password.';
  if (!HAS_SYMBOL.test(password)) return 'Add a symbol, like ! or #, to your password.';
  return null;
}
