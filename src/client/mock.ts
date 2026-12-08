/**
 * Local preview harness (VITE_MOCK=1). Not shipped to Reddit.
 * Lets us design and screenshot the game without a Reddit login.
 */

import type { AnswerResponse, DailyState, Option, Question } from '../shared/api';

const QUESTIONS: Question[] = [
  { id: 'm1', prompt: 'Which is worse?', a: 'Being 10 minutes late', b: 'Being 40 minutes early' },
  { id: 'm2', prompt: 'Would you rather…', a: 'Never wait in a line again', b: 'Never sit in traffic again' },
  { id: 'm3', prompt: 'Which is more annoying?', a: 'Someone who replies “k”', b: 'Someone who sends 11 short messages' },
  { id: 'm4', prompt: 'Which is worse?', a: 'A song stuck in your head', b: 'An itch you cannot reach' },
  { id: 'm5', prompt: 'Which would you rather have?', a: 'More time', b: 'More money' },
];

const SEED: Record<string, [number, number]> = {
  m1: [41, 63],
  m2: [58, 37],
  m3: [72, 29],
  m4: [34, 66],
  m5: [61, 44],
};

const answers: Record<string, Option> = {};
const tallies: Record<string, [number, number]> = JSON.parse(JSON.stringify(SEED));

export function mockDaily(): DailyState {
  const revealed: Record<string, [number, number]> = {};
  for (const q of QUESTIONS) {
    if (answers[q.id]) revealed[q.id] = [...tallies[q.id]!] as [number, number];
  }
  return {
    type: 'daily',
    date: new Date().toISOString().slice(0, 10),
    dayNumber: 34,
    questions: QUESTIONS,
    answers: { ...answers },
    tallies: revealed,
    score: Object.keys(answers).filter((id) => {
      const t = tallies[id]!;
      const maj: Option = t[0] >= t[1] ? 'a' : 'b';
      return answers[id] === maj;
    }).length,
    streak: 12,
    username: 'umar',
  };
}

export function mockAnswer(questionId: string, choice: Option): AnswerResponse {
  if (!answers[questionId]) {
    answers[questionId] = choice;
    const t = tallies[questionId]!;
    t[choice === 'a' ? 0 : 1] += 1;
  }
  const t = tallies[questionId]!;
  const total = t[0] + t[1];
  const majority: Option = t[0] >= t[1] ? 'a' : 'b';
  const finished = Object.keys(answers).length >= QUESTIONS.length;
  const score = Object.keys(answers).filter((id) => {
    const tt = tallies[id]!;
    const maj: Option = tt[0] >= tt[1] ? 'a' : 'b';
    return answers[id] === maj;
  }).length;
  return {
    type: 'answer',
    questionId,
    choice,
    tallies: [...t] as [number, number],
    total,
    majority,
    matched: choice === majority,
    score,
    finished,
    streak: finished ? 12 : 11,
  };
}

export function resetMock(): void {
  for (const k of Object.keys(answers)) delete answers[k];
}
