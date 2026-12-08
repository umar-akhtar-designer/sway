// import type { AnswerResponse, DailyState, Option } from '../shared/api';

// /** Mock data layer is only ever active on the local dev server. */
// export const isMock = import.meta.env.DEV === true && import.meta.env.VITE_MOCK === '1';

// export async function getDaily(): Promise<DailyState> {
//   if (isMock) {
//     const { mockDaily } = await import('./mock');
//     return mockDaily();
//   }
//   const res = await fetch('/api/daily', { headers: { accept: 'application/json' } });
//   if (!res.ok) throw new Error(`daily failed: ${res.status}`);
//   return (await res.json()) as DailyState;
// }

// export async function sendAnswer(questionId: string, choice: Option): Promise<AnswerResponse> {
//   if (isMock) {
//     const { mockAnswer } = await import('./mock');
//     return mockAnswer(questionId, choice);
//   }
//   const res = await fetch('/api/answer', {
//     method: 'POST',
//     headers: { 'content-type': 'application/json' },
//     body: JSON.stringify({ questionId, choice }),
//   });
//   if (!res.ok) throw new Error(`answer failed: ${res.status}`);
//   return (await res.json()) as AnswerResponse;
// }

import type { AnswerResponse, DailyState, Option } from '../shared/api';

/** Mock data layer is only ever active on the local dev server. */
export const isMock = import.meta.env.DEV === true && import.meta.env.VITE_MOCK === '1';

const GUEST_ID_KEY = 'sway_guest_id';
let cachedGuestId: string | undefined;

/** Give each logged-out browser a stable, separate identity. */
function getGuestId(): string {
  if (cachedGuestId) return cachedGuestId;

  try {
    const stored = localStorage.getItem(GUEST_ID_KEY);

    if (stored && /^guest_[a-f0-9-]{36}$/.test(stored)) {
      cachedGuestId = stored;
      return stored;
    }
  } catch {
    // Storage may be unavailable.
  }

  const guestId = `guest_${crypto.randomUUID()}`;
  cachedGuestId = guestId;

  try {
    localStorage.setItem(GUEST_ID_KEY, guestId);
  } catch {
    // Keep the ID in memory for this page session.
  }

  return guestId;
}

export async function getDaily(): Promise<DailyState> {
  if (isMock) {
    const { mockDaily } = await import('./mock');
    return mockDaily();
  }

  const res = await fetch('/api/daily', {
    headers: {
      accept: 'application/json',
      'X-Sway-Guest-Id': getGuestId(),
    },
  });

  if (!res.ok) throw new Error(`daily failed: ${res.status}`);

  return (await res.json()) as DailyState;
}

export async function sendAnswer(
  questionId: string,
  choice: Option
): Promise<AnswerResponse> {
  if (isMock) {
    const { mockAnswer } = await import('./mock');
    return mockAnswer(questionId, choice);
  }

  const res = await fetch('/api/answer', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Sway-Guest-Id': getGuestId(),
    },
    body: JSON.stringify({ questionId, choice }),
  });

  if (!res.ok) throw new Error(`answer failed: ${res.status}`);

  return (await res.json()) as AnswerResponse;
}
