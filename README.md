# SWAY

**Five questions. One crowd. How well do you read the room?**

A daily game for Reddit, built on **Devvit Web**. Everyone in the subreddit gets the same five dilemmas. You pick your side, then instantly see how the room split — and whether you were with the majority or against it.

> Built for **Reddit's Game of the Day Hackathon 2026**.

---

## Why this is a *daily* game, not a quiz

| Judging criterion | How SWAY answers it |
|---|---|
| **Delightful UX** | One question on screen at a time. Two big targets, keyboard `1`/`2`, no instructions wall. The split animates the moment you commit. |
| **Polish** | Fits the viewport with no scroll, 44px+ tap targets, visible focus rings, `prefers-reduced-motion`, high-contrast editorial theme, no external fonts or assets. |
| **Reddit-y** | The crowd *is* the game. The result screen sends you to the comments to argue about it. Your score is literally "how well you read this community". |
| **Daily content** | 72 hand-written dilemmas, 5 per day, selected deterministically from the date (UTC). A 14-day cycle guarantees no repeats inside a cycle and full coverage over time. |
| **Re-engagement** | Streak counter, a 5-cell result card, copy-to-clipboard share text (`🟩🟩🟨🟩🟩`), and "five new questions at midnight UTC". |

Deliberately **not**: a clone, a shooter, a platformer, a trivia app, or anything themed around karma/Snoo. The brand is its own (paper, ink, electric indigo) — nothing about it looks auto-generated.

---

## How it works

```
splash.html  ──(inline in the feed)──►  compact card + "Play today's five"
                                            │ requestExpandedMode
                                            ▼
game.html    ──►  question → reveal → question → … → result card
                        │
                        ▼
                 POST /api/answer  ──►  Redis
```

- **Client** (`src/client`): React 19 + Vite. `splash.tsx` is the inline post; `App.tsx` is the full-screen game with a small state machine (`question → reveal → … → result`).
- **Server** (`src/server`): Hono on Devvit. Two routes: `GET /api/daily` and `POST /api/answer`, plus a moderator menu action that publishes today's post.
- **Storage**: Devvit Redis. Key layout is documented at the top of `src/server/core/store.ts`. **One vote per user per question per day** is enforced by a hash check, and the endpoint is idempotent — a replay returns the stored state instead of double-counting.
- **Fairness**: the crowd split is real, never simulated. Under 20 votes the reveal says "early sample" instead of pretending the numbers are meaningful.

---

## Run it

Requires **Node 24** (Devvit's engine requirement).

```bash
export PATH=/opt/homebrew/opt/node@24/bin:$PATH   # this machine
npm install

# 1. Design preview — no Reddit login needed
VITE_MOCK=1 npm run dev:mock        # http://127.0.0.1:5273/game.html
                                    # ?demo=reveal and ?demo=result jump to those screens

# 2. On Reddit
npm run login                       # one-time, opens the browser
npm run dev                         # playtest: creates a dev subreddit + test post

# 3. Ship a version for judging
npm run deploy                      # typecheck + lint + devvit upload
```

Full step-by-step, including how to produce the **public demo post** the hackathon asks for: [`SETUP.md`](./SETUP.md).

## Repo map

```
devvit.json                    entrypoints, menu action, install trigger
src/client/App.tsx             game state machine + all screens
src/client/splash.tsx          inline post in the feed
src/client/index.css           the entire visual identity (no UI framework)
src/client/platform.ts         Devvit runtime bridge (works without Reddit too)
src/client/mock.ts             local-only mock data for design work
src/server/core/questions.ts   72-question bank + deterministic daily picker
src/server/core/store.ts       Redis: answers, tallies, streaks
src/server/routes/api.ts       GET /api/daily, POST /api/answer
src/server/routes/menu.ts      "Create today's SWAY post"
submission/                    Devpost copy + screenshots
```

## Design notes

The whole interface is one card, max 560px, centred, on a warm paper background. The only decoration is a four-pixel rule at the top of the card: indigo for side A, amber for side B — the same colours the options take when they fill with the crowd's percentages. That rule is the brand, and it does double duty as a legend.

No images, no icon fonts, no webfonts: it loads instantly inside Reddit's iframe and cannot be broken by a blocked CDN.

## Known limits

- English only.
- A streak is trusted per username; there is no anti-alt-account measure (low stakes, it's a daily poll game).
- The crowd split can be noisy early in the day — surfaced honestly rather than hidden.
- Questions are curated; there is no community submission pipeline yet (a natural v2).
