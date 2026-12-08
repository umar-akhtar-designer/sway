import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AnswerResponse, DailyState, Option } from '../shared/api';
import { getDaily, isMock, sendAnswer } from './api';
import { openComments } from './platform';

type Phase = 'loading' | 'error' | 'question' | 'reveal' | 'result';

const VERDICTS: Array<[number, string]> = [
  [4.5, 'You are the room.'],
  [3.5, 'Sharp read.'],
  [2.5, 'Right down the middle.'],
  [1.5, 'You march to your own drum.'],
  [0, 'Boldly out of step.'],
];

function verdictFor(score: number): string {
  for (const [min, text] of VERDICTS) {
    if (score >= min) return text;
  }
  return VERDICTS[VERDICTS.length - 1]![1];
}

function split(tallies: [number, number] | undefined): { a: number; b: number; total: number } {
  if (!tallies) return { a: 50, b: 50, total: 0 };
  const total = tallies[0] + tallies[1];
  if (total === 0) return { a: 50, b: 50, total: 0 };
  const a = Math.round((tallies[0] / total) * 100);
  return { a, b: 100 - a, total };
}


export function App() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [daily, setDaily] = useState<DailyState | null>(null);
  const [index, setIndex] = useState(0);
  const [reveal, setReveal] = useState<AnswerResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setPhase('loading');
    try {
      const data = await getDaily();
      setDaily(data);
      const answered = Object.keys(data.answers).length;
      if (answered >= data.questions.length) {
        setPhase('result');
        return;
      }
      const firstUnanswered = data.questions.findIndex((q) => !data.answers[q.id]);
      setIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
      setPhase('question');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setPhase('error');
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount
    void load();
  }, [load]);

  const question = daily?.questions[index];

  const choose = useCallback(
    async (choice: Option) => {
      if (!question || busy || reveal) return;
      setBusy(true);
      try {
        const res = await sendAnswer(question.id, choice);
        setReveal(res);
        setPhase('reveal');
        setDaily((d) =>
          d
            ? {
                ...d,
                answers: { ...d.answers, [question.id]: choice },
                tallies: { ...d.tallies, [question.id]: res.tallies },
                score: res.score,
                streak: res.streak,
              }
            : d
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not save your answer');
        setPhase('error');
      } finally {
        setBusy(false);
      }
    },
    [busy, question, reveal]
  );

  const advance = useCallback(() => {
    if (!daily) return;
    const nextIndex = daily.questions.findIndex((q, i) => i > index && !daily.answers[q.id]);
    setReveal(null);
    if (nextIndex === -1) {
      setPhase('result');
    } else {
      setIndex(nextIndex);
      setPhase('question');
    }
  }, [daily, index]);

  // Keyboard: 1/2 to answer, Enter/Space to advance.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'question') {
        if (e.key === '1') void choose('a');
        if (e.key === '2') void choose('b');
      }
      if (phase === 'reveal' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, choose, advance]);

  // Design preview only: ?demo=reveal or ?demo=result jumps to that screen.
  const demoStep = useRef(0);
  useEffect(() => {
    if (!isMock || !daily) return;
    const demo = new URLSearchParams(window.location.search).get('demo');
    if (!demo || demo === 'play') return;
    if (phase === 'question' && !reveal && demoStep.current < 6) {
      const q = daily.questions[index];
      if (q && !daily.answers[q.id]) {
        demoStep.current += 1;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- dev-only preview jump
        void choose('a');
      }
      return;
    }
    if (phase === 'reveal' && demo === 'result') {
      const t = window.setTimeout(() => advance(), 400);
      return () => window.clearTimeout(t);
    }
  }, [daily, phase, index, reveal, choose, advance]);

  const shareText = useMemo(() => {
    if (!daily) return '';
    const marks = daily.questions
      .map((q) => {
        const t = daily.tallies[q.id];
        const s = split(t);
        const maj: Option = s.a >= s.b ? 'a' : 'b';
        return daily.answers[q.id] === maj ? '🟩' : '🟨';
      })
      .join('');
    return `SWAY · Day ${daily.dayNumber}\n${daily.score}/5 — ${verdictFor(daily.score)}\n${marks}`;
  }, [daily]);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [shareText]);

  if (phase === 'loading') {
    return (
      <div className="shell">
        <div className="card" aria-busy="true">
          <div className="topbar">
            <div className="wordmark">
              <b>SWAY</b>
            </div>
          </div>
          <p className="hint">Loading today’s five…</p>
        </div>
      </div>
    );
  }

  if (phase === 'error' || !daily) {
    return (
      <div className="shell">
        <div className="card">
          <div className="topbar">
            <div className="wordmark">
              <b>SWAY</b>
            </div>
          </div>
          <p className="prompt">That didn’t load.</p>
          <p className="hint">{error || 'Please try again in a moment.'}</p>
          <button className="primary" onClick={() => void load()}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const hits = daily.questions.map((q) => {
      const s = split(daily.tallies[q.id]);
      const maj: Option = s.a >= s.b ? 'a' : 'b';
      return daily.answers[q.id] === maj;
    });
    return (
      <div className="shell">
        <div className="card">
          <div className="topbar">
            <div className="wordmark">
              <b>SWAY</b>
              <span>Day {daily.dayNumber}</span>
            </div>
            <div className="meta">
              <span className="pill">🔥 {daily.streak}</span>
            </div>
          </div>

          <div className="scoreline">
            <div className="score">
              {daily.score}
              <small>/5</small>
            </div>
            <div className="score-verdict">{verdictFor(daily.score)}</div>
          </div>
          <p className="hint">You matched the crowd {daily.score} out of 5 times today.</p>

          <div className="tallyrow" aria-label="Question results">
            {hits.map((hit, i) => (
              <div key={i} className={`tally ${hit ? 'hit' : 'miss'}`}>
                {hit ? '✓' : '✕'}
              </div>
            ))}
          </div>

          <details className="recap">
            <summary>See all five answers</summary>
            <ol>
              {daily.questions.map((q) => {
                const sp = split(daily.tallies[q.id]);
                const maj: Option = sp.a >= sp.b ? 'a' : 'b';
                const hit = daily.answers[q.id] === maj;
                const picked = daily.answers[q.id] === 'a' ? q.a : q.b;
                const pctPicked = daily.answers[q.id] === 'a' ? sp.a : sp.b;
                return (
                  <li key={q.id}>
                    <span className={`mk ${hit ? 'good' : 'bad'}`}>{hit ? '✓' : '✕'}</span>
                    <span className="rt">{picked}</span>
                    <span className="rp">{pctPicked}%</span>
                  </li>
                );
              })}
            </ol>
          </details>

          <div className="streakbox">
            <span style={{ fontSize: 20 }}>🔥</span>
            <div>
              <b>{daily.streak}-day streak</b>
              <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                Five new questions at midnight UTC.
              </div>
            </div>
          </div>

          <div className="actions">
            <button className="primary" style={{ marginTop: 0 }} onClick={() => void copy()}>
              {copied ? 'Copied ✓' : 'Copy my result'}
            </button>
            <button className="ghost" onClick={() => void openComments()}>
              Argue about it in the comments →
            </button>
          </div>

          <p className="footnote">
            {daily.username !== 'anonymous' ? `@${daily.username} · ` : ''}
            Same five for everyone in this subreddit.
          </p>
        </div>
      </div>
    );
  }

  if (!question) return null;

  const answered = Boolean(reveal);
  const s = reveal ? split(reveal.tallies) : split(undefined);
  const choseA = reveal?.choice === 'a';
  const winner: Option = s.a >= s.b ? 'a' : 'b';
  const sampleNote =
    s.total === 0
      ? 'Be the first to answer'
      : s.total < 20
        ? `Early sample · ${s.total} vote${s.total === 1 ? '' : 's'} so far`
        : `${s.total.toLocaleString()} votes today`;

  return (
    <div className="shell">
      <div className="card">
        <div className="topbar">
          <div className="wordmark">
            <b>SWAY</b>
            <span>Day {daily.dayNumber}</span>
          </div>
          <div className="meta">
            <span className="pill">🔥 {daily.streak}</span>
          </div>
        </div>

        <div className="dots" aria-label={`Question ${index + 1} of 5`}>
          {daily.questions.map((q, i) => (
            <div
              key={q.id}
              className={`dot ${daily.answers[q.id] ? 'done' : ''} ${i === index ? 'now' : ''}`}
            />
          ))}
        </div>

        <p className="kicker">Question {index + 1} of {daily.questions.length}</p>
        <h1 className="prompt">{question.prompt}</h1>
        <p className="hint">
          {answered ? 'Here’s how the room split.' : 'Pick what you think most people will pick.'}
        </p>

        <div className="options">
          {(['a', 'b'] as Option[]).map((key, i) => {
            const text = key === 'a' ? question.a : question.b;
            const p = key === 'a' ? s.a : s.b;
            const isWinner = answered && key === winner;
            const picked = answered && key === (choseA ? 'a' : 'b');
            return (
              <button
                key={key}
                className={`option opt-${key} ${answered ? 'reveal' : ''} ${
                  isWinner ? 'winner' : ''
                } ${picked ? 'picked' : ''}`}
                onClick={() => void choose(key)}
                disabled={answered || busy}
                aria-pressed={picked}
              >
                <span className="key">{i + 1}</span>
                <span className="label">{text}</span>
                {answered ? (
                  <span className="pct">
                    {p}%
                    <em className={picked ? 'you on' : 'you'}>{picked ? 'you' : '\u00a0'}</em>
                  </span>
                ) : null}
                {answered ? (
                  <span className="meter" aria-hidden="true">
                    <i style={{ width: `${p}%` }} />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {answered && reveal ? (
          <div aria-live="polite">
            <div className="verdict">
              <div>
                <div className="say">
                  {reveal.matched ? 'You read the room.' : 'Against the room.'}
                </div>
                <div className="sub">{sampleNote}</div>
              </div>
              <span className={`badge ${reveal.matched ? 'good' : 'bad'}`}>
                {reveal.matched ? 'Matched' : 'Minority'}
              </span>
            </div>
            <button className="primary" onClick={advance}>
              {Object.keys(daily.answers).length >= daily.questions.length
                ? 'See my score'
                : 'Next question'}
            </button>
          </div>
        ) : (
          <p className="footnote">Same five for everyone in this subreddit.</p>
        )}
      </div>
    </div>
  );
}
