import { redis } from '@devvit/web/server';
import type { Option } from '../../shared/api';

/**
 * All Redis access lives here so the route handlers stay readable.
 *
 * Key layout (per UTC day):
 *   sway:a:{date}:{user}     hash  questionId -> 'a' | 'b'   (answers)
 *   sway:r:{date}:{user}     hash  questionId -> '1' | '0'   (matched crowd?)
 *   sway:v:{date}:{qid}      hash  a -> count, b -> count    (crowd tallies)
 *   sway:s:{user}            json  { count, last }
 */

export function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

export function yesterdayUTC(): string {
  return new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
}

const answersKey = (date: string, user: string) => `sway:a:${date}:${user}`;
const resultsKey = (date: string, user: string) => `sway:r:${date}:${user}`;
const votesKey = (date: string, qid: string) => `sway:v:${date}:${qid}`;
const streakKey = (user: string) => `sway:s:${user}`;

export async function getAnswers(date: string, user: string): Promise<Record<string, Option>> {
  try {
    const raw = await redis.hGetAll(answersKey(date, user));
    const out: Record<string, Option> = {};
    for (const [k, v] of Object.entries(raw ?? {})) {
      if (v === 'a' || v === 'b') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export async function getTallies(date: string, qid: string): Promise<[number, number]> {
  try {
    const raw = await redis.hGetAll(votesKey(date, qid));
    return [Number(raw?.a ?? 0) || 0, Number(raw?.b ?? 0) || 0];
  } catch {
    return [0, 0];
  }
}

export async function getScore(date: string, user: string): Promise<number> {
  try {
    const raw = await redis.hGetAll(resultsKey(date, user));
    return Object.values(raw ?? {}).filter((v) => v === '1').length;
  } catch {
    return 0;
  }
}

export async function getStreak(user: string): Promise<number> {
  try {
    const raw = await redis.get(streakKey(user));
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { count?: number; last?: string };
    if (parsed.last === todayUTC() || parsed.last === yesterdayUTC()) {
      return Number(parsed.count ?? 0);
    }
    return 0;
  } catch {
    return 0;
  }
}

export async function hasAnswered(date: string, user: string, qid: string): Promise<boolean> {
  try {
    const existing = await redis.hGet(answersKey(date, user), qid);
    return existing === 'a' || existing === 'b';
  } catch {
    return false;
  }
}

/**
 * Records one answer. Returns the crowd split *after* this vote is counted.
 * Idempotent: a second answer for the same question is ignored upstream.
 */
export async function recordAnswer(args: {
  date: string;
  user: string;
  qid: string;
  choice: Option;
}): Promise<{ tallies: [number, number]; matched: boolean; total: number; majority: Option }> {
  const { date, user, qid, choice } = args;

  await redis.hSet(answersKey(date, user), { [qid]: choice });
  await redis.hIncrBy(votesKey(date, qid), choice, 1);

  const tallies = await getTallies(date, qid);
  const total = tallies[0] + tallies[1];
  const majority: Option = tallies[0] >= tallies[1] ? 'a' : 'b';
  const matched = choice === majority;

  await redis.hSet(resultsKey(date, user), { [qid]: matched ? '1' : '0' });
  return { tallies, matched, total, majority };
}

export async function bumpStreak(user: string): Promise<number> {
  const today = todayUTC();
  let count = 1;
  try {
    const raw = await redis.get(streakKey(user));
    const parsed = raw ? (JSON.parse(raw) as { count?: number; last?: string }) : null;
    if (parsed?.last === today) return Number(parsed.count ?? 1);
    if (parsed?.last === yesterdayUTC()) count = Number(parsed.count ?? 0) + 1;
    await redis.set(streakKey(user), JSON.stringify({ count, last: today }));
    return count;
  } catch {
    return count;
  }
}
