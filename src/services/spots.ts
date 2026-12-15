// src/services/spots.ts
// Loading surf spots from the API, nearest first.

import { get } from './api';
import { Profile } from './profile';

export type SkillLevel = Profile['skill'];

// The shape the app uses (camelCase).
export interface Spot {
  id: string;
  slug: string;
  name: string;
  city: string;
  breakType: string;
  skillLevel: SkillLevel;
  description: string;
  hazards: string;
  parking: string;
  // Used to place map pins only. Never shown to the user.
  latitude: number;
  longitude: number;
  distanceMiles: number;
}

// The shape the API uses (snake_case).
interface SpotResponse {
  id: string;
  slug: string;
  name: string;
  city: string;
  break_type: string;
  skill_level: SkillLevel;
  description: string;
  hazards: string;
  parking: string;
  latitude: number;
  longitude: number;
  distance_miles: number;
}

const fromApi = (s: SpotResponse): Spot => ({
  id: s.id,
  slug: s.slug,
  name: s.name,
  city: s.city,
  breakType: s.break_type,
  skillLevel: s.skill_level,
  description: s.description,
  hazards: s.hazards,
  parking: s.parking,
  latitude: s.latitude,
  longitude: s.longitude,
  distanceMiles: s.distance_miles,
});

interface SpotsQuery {
  // Where distances are measured from.
  latitude: number;
  longitude: number;
  // The region id, like 'socal'.
  region: string;
  // Leave out to get every skill level.
  skill?: SkillLevel;
}

export async function getSpots(token: string, query: SpotsQuery): Promise<Spot[]> {
  let path = `/spots?lat=${query.latitude}&lng=${query.longitude}&region=${query.region}`;
  if (query.skill) path += `&skill=${query.skill}`;
  const data = await get<SpotResponse[]>(path, token);
  return data.map(fromApi);
}
