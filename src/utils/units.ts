// src/utils/units.ts
// Converts what the user typed in onboarding into the API's units (cm, kg).
// Returns null when the text can't be read, so callers can show an error.

export type HeightUnit = 'ft' | 'cm';
export type WeightUnit = 'lb' | 'kg';

// "5'10\"" -> 178, "178" (cm) -> 178
export function heightToCm(value: string, unit: HeightUnit): number | null {
  if (unit === 'cm') {
    const cm = parseInt(value, 10);
    return Number.isNaN(cm) ? null : cm;
  }
  // Feet mode looks like 5'10" (or 5' while typing): feet, then optional inches.
  const match = value.match(/^(\d+)'\s*(\d*)/);
  if (!match) return null;
  const feet = parseInt(match[1], 10);
  const inches = match[2] ? parseInt(match[2], 10) : 0;
  return Math.round((feet * 12 + inches) * 2.54);
}

// 160 (lb) -> 72.6, 72.5 (kg) -> 72.5
export function weightToKg(value: string, unit: WeightUnit): number | null {
  const n = parseFloat(value);
  if (Number.isNaN(n)) return null;
  const kg = unit === 'lb' ? n * 0.45359237 : n;
  return Math.round(kg * 10) / 10;
}