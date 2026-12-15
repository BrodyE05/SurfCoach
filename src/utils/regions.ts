// src/utils/regions.ts
// The surf regions SurfCoach covers. Only Southern California for now; more get
// added here as their spots are added to the API.

import { Coords } from './location';

export interface Region {
  // Matches the `region` value the API stores on each spot.
  id: string;
  // What the user sees and what is saved in their profile.
  name: string;
  // Where distances are measured from until the user shares their location.
  center: Coords;
}

export const REGIONS: Region[] = [
  {
    id: 'socal',
    name: 'Southern California',
    center: { latitude: 33.5, longitude: -117.9 },
  },
];

export const DEFAULT_REGION = REGIONS[0];

// Matches a saved region text to a known region by name or id. Null if unknown.
export function findRegion(text: string): Region | null {
  const t = text.trim().toLowerCase();
  return REGIONS.find((r) => r.name.toLowerCase() === t || r.id === t) ?? null;
}
