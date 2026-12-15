// src/utils/location.ts
// Reading the phone's current location (asks for permission the first time).

import * as Location from 'expo-location';

export interface Coords {
  latitude: number;
  longitude: number;
}

export type LocationResult =
  | { status: 'ok'; coords: Coords }
  | { status: 'denied' } // the user said no to location access
  | { status: 'unavailable' }; // location services off, or the lookup failed

export async function getDeviceLocation(): Promise<LocationResult> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') return { status: 'denied' };

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      status: 'ok',
      coords: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
    };
  } catch {
    return { status: 'unavailable' };
  }
}
