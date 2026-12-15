import { formatInches } from './gear';

const CM_PER_INCH = 2.54;
const LB_PER_KG = 2.20462;

export type StatParts = { primary: string; secondary: string };

// 178 -> { primary: 5'10", secondary: 178 cm }
export function formatHeight(cm: number): StatParts {
  return {
    primary: formatInches(Math.round(cm / CM_PER_INCH)),
    secondary: `${Math.round(cm)} cm`,
  };
}

// 72.5 -> { primary: 160 lb, secondary: 73 kg }
export function formatWeight(kg: number): StatParts {
  return {
    primary: `${Math.round(kg * LB_PER_KG)} lb`,
    secondary: `${Math.round(kg)} kg`,
  };
}

// "beginner" -> "Beginner"
export function formatSkill(skill: string): string {
  return skill.charAt(0).toUpperCase() + skill.slice(1);
}

// "Alex M." -> "AM", "Alex" -> "A"
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : '';
  return (first + last).toUpperCase();
}

// 72.5 -> 160
export function kgToLb(kg: number): number {
    return Math.round(kg * LB_PER_KG);
  }