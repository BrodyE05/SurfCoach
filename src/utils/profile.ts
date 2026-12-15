import { formatInches } from './gear';

const CM_PER_INCH = 2.54;
const LB_PER_KG = 2.20462;

// 178 -> 5'10" (178 cm)
export function formatHeight(cm: number): string {
  return `${formatInches(Math.round(cm / CM_PER_INCH))} (${Math.round(cm)} cm)`;
}

// 72.5 -> 160 lb (73 kg)
export function formatWeight(kg: number): string {
  return `${Math.round(kg * LB_PER_KG)} lb (${Math.round(kg)} kg)`;
}

// "beginner" -> "Beginner"
export function formatSkill(skill: string): string {
  return skill.charAt(0).toUpperCase() + skill.slice(1);
}