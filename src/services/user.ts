import { get, patch, post } from './api';

export type User = {
  id: string;
  email: string;
  name: string;
};

// The API returns id, email and name, all single words,
// so no snake_case to camelCase conversion is needed here.
export async function getMe(token: string): Promise<User> {
  return get<User>('/users/me', token);
}

export async function updateName(token: string, name: string): Promise<User> {
  return patch<User>('/users/me', { name }, token);
}

export async function changeEmail(
  token: string,
  email: string,
  currentPassword: string,
): Promise<User> {
  return post<User>('/users/me/email', { email, current_password: currentPassword }, token);
}

export async function changePassword(
  token: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await post<void>(
    '/users/me/password',
    { current_password: currentPassword, new_password: newPassword },
    token,
  );
}

export async function deleteAccount(token: string, currentPassword: string): Promise<void> {
  await post<void>('/users/me/delete', { current_password: currentPassword }, token);
}