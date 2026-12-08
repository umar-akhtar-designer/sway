import type { AnswerResponse, DailyState, Option } from '../shared/api';

/** Mock data layer is only ever active on the local dev server. */
export const isMock = import.meta.env.DEV === true && import.meta.env.VITE_MOCK === '1';

export async function getDaily(): Promise<DailyState> {
  if (isMock) {
    const { mockDaily } = await import('./mock');
    return mockDaily();
  }
  const res = await fetch('/api/daily', { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`daily failed: ${res.status}`);
  return (await res.json()) as DailyState;
}

export async function sendAnswer(questionId: string, choice: Option): Promise<AnswerResponse> {
  if (isMock) {
    const { mockAnswer } = await import('./mock');
    return mockAnswer(questionId, choice);
  }
  const res = await fetch('/api/answer', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ questionId, choice }),
  });
  if (!res.ok) throw new Error(`answer failed: ${res.status}`);
  return (await res.json()) as AnswerResponse;
}
