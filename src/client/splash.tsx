/* eslint-disable react-refresh/only-export-components -- entry point, not a reusable module */
import './index.css';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { DailyState } from '../shared/api';
import { getDaily } from './api';
import { expandGame } from './platform';

function Splash() {
  const [daily, setDaily] = useState<DailyState | null>(null);

  useEffect(() => {
    getDaily()
      .then(setDaily)
      .catch(() => setDaily(null));
  }, []);

  const next = daily?.questions.find((q) => !daily.answers[q.id]);
  const done = daily ? Object.keys(daily.answers).length >= daily.questions.length : false;

  return (
    <div className="shell" style={{ minHeight: 'auto', padding: '10px 12px' }}>
      <div className="splash">
        <div className="topbar" style={{ marginBottom: 8 }}>
          <div className="wordmark">
            <b>SWAY</b>
            <span>{daily ? `Day ${daily.dayNumber}` : 'Daily'}</span>
          </div>
          {daily && daily.streak > 0 ? (
            <div className="meta">
              <span className="pill">🔥 {daily.streak}</span>
            </div>
          ) : null}
        </div>

        <p className="teaser">
          {done ? 'You’ve read the room today.' : (next?.prompt ?? 'Five questions. One crowd.')}
        </p>
        <p className="vs">
          {done
            ? `You matched the crowd ${daily?.score ?? 0}/5. New five at midnight UTC.`
            : next
              ? `${next.a} — or — ${next.b}`
              : 'Guess what the subreddit picks. Then see the split.'}
        </p>

        <button
          className="primary"
          style={{ marginTop: 0 }}
          onClick={(e) => void expandGame(e.nativeEvent)}
        >
          {done ? 'See today’s result →' : 'Play today’s five →'}
        </button>
        <p className="footnote" style={{ marginTop: 10 }}>
          Pick your side. We show you how everyone voted.
        </p>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
