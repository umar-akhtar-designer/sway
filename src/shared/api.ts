/**
 * Shared types between the Hono server and the React client.
 */

export type Option = 'a' | 'b';

export type Question = {
  id: string;
  prompt: string;
  a: string;
  b: string;
};

export type DailyState = {
  type: 'daily';
  date: string;
  dayNumber: number;
  questions: Question[];
  /** Answers already given today: questionId -> choice */
  answers: Record<string, Option>;
  /** Revealed tallies for answered questions: questionId -> [a, b] */
  tallies: Record<string, [number, number]>;
  score: number;
  streak: number;
  username: string;
};

export type AnswerResponse = {
  type: 'answer';
  questionId: string;
  choice: Option;
  tallies: [number, number];
  total: number;
  majority: Option;
  matched: boolean;
  score: number;
  finished: boolean;
  streak: number;
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};

export type MenuResponse = {
  navigateTo?: string;
  showToast?: string;
};
