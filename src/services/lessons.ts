// src/services/lessons.ts
// Loading lessons and saving progress through the API.

import { get, post } from './api';
import { SkillLevel } from './spots';

export type LessonTopic = 'getting-started' | 'in-the-water' | 'waves-and-safety' | 'gear-care';
export type HowCompleted = 'read' | 'skipped';

export type Block =
  | { type: 'paragraph' | 'tip' | 'warning'; text: string }
  | { type: 'bullets'; items: string[] };

export interface Video {
  title: string;
  url: string;
  // The "what to watch for" line.
  note: string;
}

export interface LessonPage {
  position: number;
  kind: 'text' | 'video' | 'mistakes';
  title: string;
  blocks: Block[];
  videos: Video[];
}

// One row in the Learn list, with this user's lock and progress.
export interface LessonSummary {
  id: string;
  slug: string;
  topic: LessonTopic;
  title: string;
  summary: string;
  skillLevel: SkillLevel;
  readMinutes: number;
  locked: boolean;
  canSkip: boolean;
  howCompleted: HowCompleted | null;
}

export interface Lesson extends LessonSummary {
  keyPoints: string[];
  pages: LessonPage[];
}

// The shapes the API uses (snake_case).
interface SummaryResponse {
  id: string;
  slug: string;
  topic: LessonTopic;
  title: string;
  summary: string;
  skill_level: SkillLevel;
  read_minutes: number;
  locked: boolean;
  can_skip: boolean;
  how_completed: HowCompleted | null;
}

interface LessonResponse extends SummaryResponse {
  key_points: string[];
  pages: LessonPage[];
}

const summaryFromApi = (l: SummaryResponse): LessonSummary => ({
  id: l.id,
  slug: l.slug,
  topic: l.topic,
  title: l.title,
  summary: l.summary,
  skillLevel: l.skill_level,
  readMinutes: l.read_minutes,
  locked: l.locked,
  canSkip: l.can_skip,
  howCompleted: l.how_completed,
});

export async function getLessons(token: string): Promise<LessonSummary[]> {
  const data = await get<SummaryResponse[]>('/lessons', token);
  return data.map(summaryFromApi);
}

export async function getLesson(token: string, slug: string): Promise<Lesson> {
  const data = await get<LessonResponse>(`/lessons/${slug}`, token);
  return { ...summaryFromApi(data), keyPoints: data.key_points, pages: data.pages };
}

export async function markLessonDone(token: string, slug: string): Promise<void> {
  await post(`/lessons/${slug}/done`, undefined, token);
}

export async function skipLesson(token: string, slug: string): Promise<void> {
  await post(`/lessons/${slug}/skip`, undefined, token);
}