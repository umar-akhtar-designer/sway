// import { Hono } from 'hono';
// import { reddit } from '@devvit/web/server';
// import type { AnswerResponse, DailyState, ErrorResponse, Option } from '../../shared/api';
// import { dayNumber, findQuestion, questionsForDate, utcDate } from '../core/questions';
// import {
//   bumpStreak,
//   getAnswers,
//   getScore,
//   getStreak,
//   getTallies,
//   hasAnswered,
//   recordAnswer,
// } from '../core/store';

// export const api = new Hono();

// const PER_DAY = 5;

// async function currentUser(): Promise<string> {
//   try {
//     return (await reddit.getCurrentUsername()) ?? 'anonymous';
//   } catch {
//     return 'anonymous';
//   }
// }

// async function buildDaily(user: string, date: string): Promise<DailyState> {
//   const questions = questionsForDate(date);
//   const answers = await getAnswers(date, user);
//   const tallies: Record<string, [number, number]> = {};
//   for (const q of questions) {
//     if (answers[q.id]) tallies[q.id] = await getTallies(date, q.id);
//   }
//   return {
//     type: 'daily',
//     date,
//     dayNumber: dayNumber(date),
//     questions,
//     answers,
//     tallies,
//     score: await getScore(date, user),
//     streak: await getStreak(user),
//     username: user,
//   };
// }

// api.get('/daily', async (c) => {
//   try {
//     const user = await currentUser();
//     const date = utcDate();
//     return c.json<DailyState>(await buildDaily(user, date));
//   } catch (error) {
//     console.error('daily error', error);
//     return c.json<ErrorResponse>({ status: 'error', message: 'Could not load today' }, 500);
//   }
// });

// api.post('/answer', async (c) => {
//   const body = (await c.req.json().catch(() => null)) as
//     | { questionId?: string; choice?: string }
//     | null;

//   const questionId = body?.questionId ?? '';
//   const choice = body?.choice;

//   if (choice !== 'a' && choice !== 'b') {
//     return c.json<ErrorResponse>({ status: 'error', message: 'choice must be a or b' }, 400);
//   }

//   const date = utcDate();
//   const todays = questionsForDate(date);
//   if (!todays.some((q) => q.id === questionId)) {
//     return c.json<ErrorResponse>({ status: 'error', message: 'question not in today’s set' }, 400);
//   }

//   const user = await currentUser();

//   // Idempotent: replay returns the stored state instead of double counting.
//   if (await hasAnswered(date, user, questionId)) {
//     const answers = await getAnswers(date, user);
//     const tallies = await getTallies(date, questionId);
//     const total = tallies[0] + tallies[1];
//     const majority: Option = tallies[0] >= tallies[1] ? 'a' : 'b';
//     return c.json<AnswerResponse>({
//       type: 'answer',
//       questionId,
//       choice: answers[questionId] ?? choice,
//       tallies,
//       total,
//       majority,
//       matched: (answers[questionId] ?? choice) === majority,
//       score: await getScore(date, user),
//       finished: Object.keys(answers).length >= PER_DAY,
//       streak: await getStreak(user),
//     });
//   }

//   const result = await recordAnswer({ date, user, qid: questionId, choice });
//   const answers = await getAnswers(date, user);
//   const finished = Object.keys(answers).length >= PER_DAY;
//   const streak = finished ? await bumpStreak(user) : await getStreak(user);

//   return c.json<AnswerResponse>({
//     type: 'answer',
//     questionId,
//     choice,
//     tallies: result.tallies,
//     total: result.total,
//     majority: result.majority,
//     matched: result.matched,
//     score: await getScore(date, user),
//     finished,
//     streak,
//   });
// });

// api.get('/question/:id', async (c) => {
//   const q = findQuestion(c.req.param('id'));
//   if (!q) return c.json<ErrorResponse>({ status: 'error', message: 'not found' }, 404);
//   const tallies = await getTallies(utcDate(), q.id);
//   return c.json({ type: 'question', question: q, tallies });
// });



import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';
import type { AnswerResponse, DailyState, ErrorResponse, Option } from '../../shared/api';
import { dayNumber, findQuestion, questionsForDate, utcDate } from '../core/questions';
import {
  bumpStreak,
  getAnswers,
  getScore,
  getStreak,
  getTallies,
  hasAnswered,
  recordAnswer,
} from '../core/store';

export const api = new Hono();

const PER_DAY = 5;

type UserIdentity = {
  id: string;
  username: string;
};

async function currentUser(guestId: string): Promise<UserIdentity> {
  try {
    const username = await reddit.getCurrentUsername();

    if (username) {
      return { id: username, username };
    }
  } catch {
    // Logged-out players do not have a Reddit username.
  }

  // Validate guest ID before using it in Redis keys.
  if (!/^guest_[a-f0-9-]{36}$/.test(guestId)) {
    throw new Error('A valid guest ID is required');
  }

  return {
    id: guestId,
    username: 'anonymous',
  };
}

async function buildDaily(
  user: string,
  date: string,
  username: string
): Promise<DailyState> {
  const questions = questionsForDate(date);
  const answers = await getAnswers(date, user);
  const tallies: Record<string, [number, number]> = {};

  for (const q of questions) {
    if (answers[q.id]) {
      tallies[q.id] = await getTallies(date, q.id);
    }
  }

  return {
    type: 'daily',
    date,
    dayNumber: dayNumber(date),
    questions,
    answers,
    tallies,
    score: await getScore(date, user),
    streak: await getStreak(user),
    username,
  };
}

api.get('/daily', async (c) => {
  try {
    const identity = await currentUser(
      c.req.header('X-Sway-Guest-Id') ?? ''
    );

    const date = utcDate();

    return c.json<DailyState>(
      await buildDaily(identity.id, date, identity.username)
    );
  } catch (error) {
    console.error('daily error', error);

    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not load today' },
      500
    );
  }
});

api.post('/answer', async (c) => {
  const body = (await c.req.json().catch(() => null)) as
    | { questionId?: string; choice?: string }
    | null;

  const questionId = body?.questionId ?? '';
  const choice = body?.choice;

  if (choice !== 'a' && choice !== 'b') {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'choice must be a or b' },
      400
    );
  }

  const date = utcDate();
  const todays = questionsForDate(date);

  if (!todays.some((q) => q.id === questionId)) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'question not in today’s set' },
      400
    );
  }

  let identity: UserIdentity;

  try {
    identity = await currentUser(
      c.req.header('X-Sway-Guest-Id') ?? ''
    );
  } catch {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Valid guest ID required' },
      400
    );
  }

  const user = identity.id;

  // Idempotent: replay returns the stored state instead of double counting.
  if (await hasAnswered(date, user, questionId)) {
    const answers = await getAnswers(date, user);
    const tallies = await getTallies(date, questionId);
    const total = tallies[0] + tallies[1];
    const majority: Option = tallies[0] >= tallies[1] ? 'a' : 'b';

    return c.json<AnswerResponse>({
      type: 'answer',
      questionId,
      choice: answers[questionId] ?? choice,
      tallies,
      total,
      majority,
      matched: (answers[questionId] ?? choice) === majority,
      score: await getScore(date, user),
      finished: Object.keys(answers).length >= PER_DAY,
      streak: await getStreak(user),
    });
  }

  const result = await recordAnswer({
    date,
    user,
    qid: questionId,
    choice,
  });

  const answers = await getAnswers(date, user);
  const finished = Object.keys(answers).length >= PER_DAY;
  const streak = finished
    ? await bumpStreak(user)
    : await getStreak(user);

  return c.json<AnswerResponse>({
    type: 'answer',
    questionId,
    choice,
    tallies: result.tallies,
    total: result.total,
    majority: result.majority,
    matched: result.matched,
    score: await getScore(date, user),
    finished,
    streak,
  });
});

api.get('/question/:id', async (c) => {
  const q = findQuestion(c.req.param('id'));

  if (!q) {
    return c.json<ErrorResponse>({ status: 'error', message: 'not found' }, 404);
  }

  const tallies = await getTallies(utcDate(), q.id);

  return c.json({
    type: 'question',
    question: q,
    tallies,
  });
});



