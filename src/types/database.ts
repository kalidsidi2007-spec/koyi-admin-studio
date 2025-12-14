export interface Course {
  id: string;
  title: string;
  language_code: 'ha' | 'za' | 'ta';
  level: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  title: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  lesson_id: string;
  type: string;
  prompt: string;
  correct_answer: string;
  distractors: string[];
  audio_url: string | null;
  created_at: string;
  updated_at: string;
}

export type LanguageCode = 'ha' | 'za' | 'ta';

export const LANGUAGES: Record<LanguageCode, string> = {
  ha: 'Hausa',
  za: 'Zarma',
  ta: 'Tamashek',
};

export const LEVELS = [
  'débutant',
  'intermédiaire',
  'avancé',
] as const;

export const EXERCISE_TYPES = [
  'multiple_choice',
  'translation',
  'listening',
  'fill_blank',
] as const;
