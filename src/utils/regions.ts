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
  keywords: string[];
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number };
}

export const REGIONS: Region[] = [
  {
    id: 'socal',
    name: 'Southern California',
    center: { latitude: 33.5, longitude: -117.9 },
    keywords: [
      'socal',
      'so cal',
      'southern california',
      'california',
      'san diego',
      'la jolla',
      'encinitas',
      'oceanside',
      'orange county',
      'los angeles',
      'malibu',
      'ventura',
      'huntington beach',
      'newport beach',
      'san clemente',
    ],
    bounds: { minLat: 32.5, maxLat: 34.6, minLng: -120.7, maxLng: -116.8 },
  },
];

export const DEFAULT_REGION = REGIONS[0];

// Matches a saved region text to a known region by name or id. Null if unknown.
export function findRegion(text: string): Region | null {
  const t = text.trim().toLowerCase();
  return REGIONS.find((r) => r.name.toLowerCase() === t || r.id === t) ?? null;
}

// Blank query returns every region. Otherwise the query must sit inside the
// name or a keyword.
export function searchRegions(query: string): Region[] {
  const q = query.trim().toLowerCase();
  if (q === '') return REGIONS;
  return REGIONS.filter(
    (r) =>
      r.name.toLowerCase().includes(q) ||
      r.keywords.some((keyword) => keyword.toLowerCase().includes(q)),
  );
}

export function regionForCoords(coords: Coords): Region | null {
  return (
    REGIONS.find(
      (r) =>
        coords.latitude >= r.bounds.minLat &&
        coords.latitude <= r.bounds.maxLat &&
        coords.longitude >= r.bounds.minLng &&
        coords.longitude <= r.bounds.maxLng,
    ) ?? null
  );
}
