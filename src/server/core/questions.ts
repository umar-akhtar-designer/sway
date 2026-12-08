/**
 * The content bank.
 *
 * Every day uses exactly five questions, chosen deterministically from the
 * date so that every player in the subreddit gets the same five. The bank is
 * shuffled per 14-day cycle, which guarantees no repeats inside a cycle and
 * full coverage of the bank over time.
 *
 * Design rule for a good SWAY question: two defensible options, no factual
 * answer, and roughly a 40-60 split. If 95% pick the same side it is not a
 * question, it is a fact.
 */

import type { Question } from '../../shared/api';

export const QUESTIONS: Question[] = [
  { id: 'q01', prompt: 'Which is worse?', a: 'Being 10 minutes late', b: 'Being 40 minutes early' },
  { id: 'q02', prompt: 'Would you rather…', a: 'Never wait in a line again', b: 'Never sit in traffic again' },
  { id: 'q03', prompt: 'Which is more annoying?', a: 'Someone who replies “k”', b: 'Someone who sends 11 short messages' },
  { id: 'q04', prompt: 'Which is worse?', a: 'Losing your keys', b: 'Losing your wallet' },
  { id: 'q05', prompt: 'Which is worse?', a: 'A haircut you hate', b: 'A haircut you paid too much for' },
  { id: 'q06', prompt: 'Would you rather…', a: 'Always be 20 minutes early', b: 'Always arrive exactly on time' },
  { id: 'q07', prompt: 'Which would hurt more?', a: 'No wifi for a week', b: 'No hot water for a week' },
  { id: 'q08', prompt: 'Which is more satisfying?', a: 'Popping bubble wrap', b: 'Peeling dried glue off your hand' },
  { id: 'q09', prompt: 'Which is worse?', a: 'A song stuck in your head', b: 'An itch you cannot reach' },
  { id: 'q10', prompt: 'Which is worse?', a: 'Cold pizza', b: 'Soggy fries' },
  { id: 'q11', prompt: 'Which is worse?', a: 'Being ignored in the group chat', b: 'Being the last one to find out' },
  { id: 'q12', prompt: 'Would you rather have…', a: 'A personal chef', b: 'A personal driver' },
  { id: 'q13', prompt: 'Which is more stressful?', a: 'A job interview', b: 'A first date' },
  { id: 'q14', prompt: 'Which is worse?', a: 'Forgetting a name mid-sentence', b: 'Waving at someone who wasn’t waving at you' },
  { id: 'q15', prompt: 'Which is worse?', a: 'Autocorrect betraying you', b: 'Sending it to the wrong person' },
  { id: 'q16', prompt: 'Which is better?', a: 'A window seat', b: 'An aisle seat' },
  { id: 'q17', prompt: 'Which is worse?', a: 'An awkward silence', b: 'Forced small talk' },
  { id: 'q18', prompt: 'Which is worse?', a: 'Being cold', b: 'Being sweaty' },
  { id: 'q19', prompt: 'Would you rather…', a: 'Never be late again', b: 'Never be bored again' },
  { id: 'q20', prompt: 'Which is more overrated?', a: 'Brunch', b: 'Fireworks' },
  { id: 'q21', prompt: 'Which is worse?', a: 'A slow walker in front of you', b: 'A fast walker right behind you' },
  { id: 'q22', prompt: 'Which is better?', a: 'Sunrise', b: 'Sunset' },
  { id: 'q23', prompt: 'Which is worse?', a: 'A 3-hour flight with no entertainment', b: 'A 3-hour layover' },
  { id: 'q24', prompt: 'Which hurts more?', a: 'Stubbing your toe', b: 'Biting your tongue' },
  { id: 'q25', prompt: 'Which is worse?', a: 'Waking up before your alarm', b: 'Waking up two hours after it' },
  { id: 'q26', prompt: 'Which is worse?', a: 'A spider in your room', b: 'A mosquito in your room' },
  { id: 'q27', prompt: 'Which is worse?', a: 'Monday morning', b: 'Sunday night' },
  { id: 'q28', prompt: 'Which is better?', a: 'Texting', b: 'Calling' },
  { id: 'q29', prompt: 'Which is worse?', a: 'First to arrive at a party', b: 'Last to leave it' },
  { id: 'q30', prompt: 'Which is worse?', a: 'Forgetting your umbrella', b: 'Carrying one all day for nothing' },
  { id: 'q31', prompt: 'Which is more fun?', a: 'Planning the trip', b: 'Remembering the trip' },
  { id: 'q32', prompt: 'Would you rather…', a: 'Always know what people think of you', b: 'Never know' },
  { id: 'q33', prompt: 'Which is worse?', a: 'A fridge full of food and nothing to eat', b: 'Leftovers you are sick of' },
  { id: 'q34', prompt: 'Which is worse?', a: 'No phone for a day', b: 'No headphones for a day' },
  { id: 'q35', prompt: 'Which is better?', a: 'One great gift', b: 'Ten small ones' },
  { id: 'q36', prompt: 'Which is worse?', a: 'A meal someone else ordered for you', b: 'A haircut someone else chose' },
  { id: 'q37', prompt: 'Which is worse?', a: 'A loud neighbour at 2am', b: 'A lawnmower at 8am' },
  { id: 'q38', prompt: 'Which is worse?', a: 'An elevator that stops on every floor', b: 'A bus that is always 15 minutes late' },
  { id: 'q39', prompt: 'Which would you give up?', a: 'Coffee', b: 'Chocolate' },
  { id: 'q40', prompt: 'Which is worse?', a: 'A nightmare', b: 'The dream where you are late for something' },
  { id: 'q41', prompt: 'Which is more satisfying?', a: 'The first sip', b: 'The last bite' },
  { id: 'q42', prompt: 'Which ruins a day more?', a: 'Rain on your one day off', b: 'Rain on a day you had plans' },
  { id: 'q43', prompt: 'Which makes a city better?', a: 'Being walkable', b: 'Great public transit' },
  { id: 'q44', prompt: 'Which is worse?', a: 'A friend who is always late', b: 'A friend who cancels last minute' },
  { id: 'q45', prompt: 'Which is worse?', a: 'Being wrong and knowing it', b: 'Being wrong and never finding out' },
  { id: 'q46', prompt: 'Which is better?', a: 'Knowing the ending', b: 'Being surprised' },
  { id: 'q47', prompt: 'Which is worse?', a: 'A painfully slow connection', b: 'A completely silent phone all day' },
  { id: 'q48', prompt: 'Which is worse?', a: 'Being talked over', b: 'Being asked to repeat yourself' },
  { id: 'q49', prompt: 'Which would you rather have?', a: 'More time', b: 'More money' },
  { id: 'q50', prompt: 'Which is worse?', a: 'A group project', b: 'A group chat' },
  { id: 'q51', prompt: 'Which failure is worse?', a: 'Your alarm failing once', b: 'Your calendar failing once' },
  { id: 'q52', prompt: 'Which is better?', a: 'Breakfast for dinner', b: 'Dinner for breakfast' },
  { id: 'q53', prompt: 'Which is worse?', a: 'A typo everyone sees', b: 'A mistake only you know about' },
  { id: 'q54', prompt: 'Which is worse?', a: 'Being misunderstood', b: 'Being understood too well' },
  { id: 'q55', prompt: 'What matters more?', a: 'Being on time', b: 'Being prepared' },
  { id: 'q56', prompt: 'Which is worse?', a: 'A surprise party', b: 'A surprise test' },
  { id: 'q57', prompt: 'Which is better?', a: 'The book', b: 'The movie' },
  { id: 'q58', prompt: 'Which is worse?', a: 'A 6am flight', b: 'An 11pm arrival' },
  { id: 'q59', prompt: 'Which is worse?', a: 'Too hot', b: 'Too cold' },
  { id: 'q60', prompt: 'Which is better?', a: 'The same meal every day', b: 'Never the same meal twice' },
  { id: 'q61', prompt: 'Which is worse?', a: 'Losing a 30-day streak', b: 'Never starting one' },
  { id: 'q62', prompt: 'Which is worse?', a: 'Someone spoiling a show', b: 'Someone spoiling a book' },
  { id: 'q63', prompt: 'Which is better?', a: 'A few close friends', b: 'A big circle of casual friends' },
  { id: 'q64', prompt: 'Which is worse?', a: 'An empty fridge', b: 'A full fridge and no time to cook' },
  { id: 'q65', prompt: 'Which is worse?', a: 'A meeting that could be an email', b: 'An email that turns into a meeting' },
  { id: 'q66', prompt: 'Which schedule would you take?', a: 'Four 10-hour days', b: 'Five 8-hour days' },
  { id: 'q67', prompt: 'Which is worse?', a: 'Waiting for a reply', b: 'Replying too fast' },
  { id: 'q68', prompt: 'Which is worse?', a: 'A dead battery', b: 'A flat tire' },
  { id: 'q69', prompt: 'Which is better?', a: 'Learning something new', b: 'Mastering something old' },
  { id: 'q70', prompt: 'Which is worse?', a: 'A boring party', b: 'A party you weren’t invited to' },
  { id: 'q71', prompt: 'Which is worse?', a: 'Arriving early and waiting', b: 'Arriving late and rushing' },
  { id: 'q72', prompt: 'Which is worse?', a: 'No signal in a new city', b: 'No cash in a new city' },
];

const PER_DAY = 5;
const DAY_MS = 86_400_000;
/** Day 1 of the game. */
const EPOCH = Date.UTC(2026, 11, 9);

function hash32(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = items.slice();
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

export function utcDate(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function dayNumber(date: string): number {
  const t = Date.parse(`${date}T00:00:00Z`);
  return Math.max(1, Math.floor((t - EPOCH) / DAY_MS) + 1);
}

export function questionsForDate(date: string): Question[] {
  const dayIndex = Math.max(0, dayNumber(date) - 1);
  const cycleLength = Math.floor(QUESTIONS.length / PER_DAY);
  const cycle = Math.floor(dayIndex / cycleLength);
  const slot = dayIndex % cycleLength;
  const order = seededShuffle(QUESTIONS, hash32(`sway-cycle-${cycle}`));
  return order.slice(slot * PER_DAY, slot * PER_DAY + PER_DAY);
}

export function findQuestion(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}
