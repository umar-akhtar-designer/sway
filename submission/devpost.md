# Devpost submission — SWAY

## Project name
**SWAY**

## Elevator pitch (≤200 chars)
Five questions a day. Everyone in the subreddit answers the same ones. You pick your side, see how the room really split, and find out whether you actually read this community.

---

## Inspiration
Reddit is the only place where "what does everyone else think?" is a genuine sport. Polls get thousands of votes and a comment section that argues for days, but the poll itself is over in one tap. We wanted to turn that instinct into a game: don't just answer — **predict the room**.

The daily loop comes from the thing that makes Reddit feel alive: the crowd is different every day, and nobody knows which way it will break.

## What it does
Each day, SWAY serves five dilemmas to the whole subreddit:

- **You pick a side** (`1` or `2`, or tap).
- **The room reveals itself instantly** — an animated split with the real vote counts.
- **You find out if you matched the majority**, or ended up in the minority.
- **After five**, you get a result card: your score out of five, your streak, a copyable `🟩🟩🟨🟩🟩` line, and a button straight into the comments to argue about it.

Same five questions for everyone in the subreddit, picked deterministically from the UTC date. New five at midnight UTC.

## How we built it
**Devvit Web** — React 19 + Vite for the client, Hono on the Devvit server, Devvit Redis for state.

- `splash.html` is the inline post in the feed: a compact card with today's first question and one button. It requests the full-screen `game.html` entrypoint.
- `GET /api/daily` returns today's five questions plus your answers, the splits you've already seen, your score and your streak.
- `POST /api/answer` writes the vote, increments the crowd tally, and returns the split **after** your vote. It is **idempotent** — replaying a request returns the stored state instead of double-counting, and one user cannot vote twice on the same question in a day.
- Redis keys are namespaced per UTC day, so yesterday's results stay intact and today starts clean.

**Content:** 72 hand-written dilemmas (no factual answer, genuinely 40-60 splits). A seeded 14-day shuffle selects five per day, which means no repeats inside a cycle and full coverage over time — the daily content is calibrated, not random.

**Fairness:** the split is real, never simulated. Under 20 votes the reveal says "early sample" rather than presenting a 3-vote result as the will of the people.

## Challenges
- **Fitting Reddit's iframe.** The game has to fit the viewport with no scrolling, on a laptop and a phone, inside someone else's chrome. That constraint drove the entire design: one card, one question, two targets.
- **Making a vote feel like a reveal.** The percentage bar has to animate *after* you commit, and the "you" marker has to be obvious without adding a fourth colour. The top rule of the card (indigo for A, amber for B) doubles as the legend and the fill colour.
- **Not faking the crowd.** It is tempting to seed numbers so the first player sees a satisfying split. We didn't — the UI is honest about small samples instead.

## Accomplishments
- A complete daily loop — play, reveal, score, streak, share, comment — inside Reddit, with no external services.
- An interface with no webfonts, no images and no icon fonts: it loads instantly and cannot break on a blocked CDN.
- Accessibility that is actually implemented: 44px+ targets, visible focus rings, keyboard play, `prefers-reduced-motion`, semantic buttons and `aria-live` for the reveal.
- Server-enforced one-vote-per-user-per-day with an idempotent endpoint.

## What we learned
Daily games live or die on the **end state**. The question screen is fun for ten seconds; the result card is what brings someone back tomorrow. We spent more time on the score, the streak and the share line than on the gameplay itself — and that is the correct ratio.

## What's next
- Community-submitted dilemmas, moderated through a Devvit form, so the subreddit writes its own daily content.
- Weekly leaderboards and a "most contrarian" flair for people who keep landing in the minority.
- Localisation, starting with the subreddits that ask for it.
- Optional mod-triggered scheduling so a fresh post appears automatically each day.

## Built with
`devvit` · `devvit-web` · `react` · `vite` · `hono` · `redis` · `typescript` · `tailwindcss`

---

## Judge cheat-sheet (keep, don't paste)
- **Is it really on Reddit?** Yes — app listing + live demo post links are in the submission form.
- **Where's the daily content?** 72 curated dilemmas, deterministic 5/day, 14-day cycle, no repeats inside a cycle.
- **Is the crowd real?** Yes. Real Redis tallies. Small samples are labelled "early sample".
- **Can someone cheat?** One vote per user per question per day is enforced server-side; the endpoint is idempotent.
- **Does it fit the viewport?** One card, max 560px, no scroll, tested down to 380px wide.
