// src/utils/topics.ts
// Small helpers for showing lessons.

import { LessonSummary, LessonTopic } from '../services/lessons';

export const TOPIC_LABELS: Record<LessonTopic, string> = {
  'getting-started': 'Getting started',
  'in-the-water': 'In the water',
  'waves-and-safety': 'Waves and safety',
  'gear-care': 'Gear care',
};

export interface TopicSection {
  topic: LessonTopic;
  data: LessonSummary[];
}

// Groups lessons under their topic, keeping the order the API sent.
export function groupByTopic(lessons: LessonSummary[]): TopicSection[] {
  const sections: TopicSection[] = [];
  for (const lesson of lessons) {
    const section = sections.find((s) => s.topic === lesson.topic);
    if (section) section.data.push(lesson);
    else sections.push({ topic: lesson.topic, data: [lesson] });
  }
  return sections;
}