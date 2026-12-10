// src/services/profile.ts
// Reading and saving the user's profile (height, weight, skill, region).

import { ApiError, get, put } from './api';

// The shape the app uses (camelCase, metric units).
export interface Profile {
  heightCm: number;
  weightKg: number;
  skill: 'beginner' | 'intermediate' | 'expert';
  region: string;
}

// The shape the API uses (snake_case).
interface ProfileResponse {
  height_cm: number;
  weight_kg: number;
  skill: Profile['skill'];
  region: string;
}

const fromApi = (p: ProfileResponse): Profile => ({
  heightCm: p.height_cm,
  weightKg: p.weight_kg,
  skill: p.skill,
  region: p.region,
});

// Returns null when the user hasn't finished onboarding (the API answers 404).
export async function getProfile(token: string): Promise<Profile | null> {
  try {
    return fromApi(await get<ProfileResponse>('/users/me/profile', token));
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function saveProfile(token: string, profile: Profile): Promise<Profile> {
  const body = {
    height_cm: profile.heightCm,
    weight_kg: profile.weightKg,
    skill: profile.skill,
    region: profile.region,
  };
  return fromApi(await put<ProfileResponse>('/users/me/profile', body, token));
}