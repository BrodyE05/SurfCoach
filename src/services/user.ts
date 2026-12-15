import { get } from './api';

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