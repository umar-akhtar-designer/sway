# SETUP — from this folder to a judged submission

Everything below happens in a terminal, in this folder.
Total time: about 20 minutes, most of it waiting for Reddit.

> **Never run `npm run launch`.** That submits the app for public review. The hackathon
> explicitly asks you *not* to publish. `npm run deploy` (upload only) is what you want.

---

## 0. Use Node 24 for these commands

Your Mac's default Node is 22, but Devvit requires 24. Run this **once per terminal**:

```bash
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
node -v          # must print v24.x
```

---

## 1. Log the CLI into Reddit (one time, ~2 min)

```bash
cd "/Users/umarakhtar/Documents/Default Project/sway"
npm run login
```

It prints a URL and opens your browser. Log in with the Reddit account you want to own
the app, click **Authorize**, then paste the token it gives you back into the terminal.

You should see: `Your Devvit authentication token has been saved to /Users/…/.devvit/token`

---

## 2. Play your own game on Reddit (~3 min)

```bash
npm run dev
```

This builds, uploads a *playtest* version, creates a dev subreddit for you, and prints
something like:

```
✓ Playtest ready
➜ URL: https://www.reddit.com/r/sway_dev/?playtest=sway
```

Open that URL. You will see the inline **SWAY** card in the feed. Click **Play today's
five →** and finish all five questions.

**Check these while you are in there:**
- [ ] The inline card fits the feed (no clipping).
- [ ] The expanded game needs **no scrolling** on a laptop.
- [ ] Answering reveals the split with an animated bar.
- [ ] After question 5 you land on the result card with a score, streak, and two buttons.
- [ ] "Argue about it in the comments" opens the post's comment thread.

If something looks wrong, edit the code — `npm run dev` hot-reloads.

---

## 3. Make the **public demo post** judges will click (~4 min)

The hackathon judges your game from a demo link, so it has to work for *them*, not just
for you. The playtest post is tied to your session, so make a real post instead.

1. Upload a real version (no publishing):

   ```bash
   npm run deploy
   ```

   This runs typecheck + lint, then `devvit upload`. The app is named **sway-game**
   (the name `sway` was taken). When it finishes, your app listing exists at:

   ```
   https://developers.reddit.com/apps/sway-game
   ```

2. **Important:** the playtest subreddit (`r/sway_game_dev`) is **private**, so judges
   cannot use it. Create a public community for the demo:

   - Open https://www.reddit.com/subreddits/create
   - Name: `SwayGame` (or anything you like), type: **Public**
   - Create it.

3. Open your app page → **Add to community** → choose the public subreddit you just
   created → install.

4. Go to that subreddit. You now have a moderator menu item:
   **Create today's SWAY post**. Click it. (The install trigger may already have made
   one — use that post if it is there.)

5. The post opens. Copy its URL from the address bar — this is your **demo post**.

6. Open the demo post **in a private/incognito window** (not logged in as you) and play
   one question. If it plays, judges can play it.

- [ ] Demo post plays in incognito.
- [ ] You have the post URL copied.
- [ ] You have the app listing URL copied.

---

## 4. Submit on Devpost

Use `submission/devpost.md` for the text, and these two links:

| Devpost field | Value |
|---|---|
| App listing | `https://developers.reddit.com/apps/sway-game` |
| Demo post | the URL from step 3.5 |
| Thumbnail | `submission/thumbnail.png` |
| Video (optional but strongly recommended) | 60-second screen recording of step 2 |

---

## Troubleshooting

**`npm run deploy` fails with lint/type errors**
Run `npm run test:types` and `npm run lint` to see them. Both must be silent before upload.

**The menu item "Create today's SWAY post" is missing**
Menu items only show for **moderators** of a subreddit where the app is installed. Check
you are a mod, and that the app is installed on *that* subreddit.

**The post says "playtest" / only you can see it**
You are still on the playtest version. Do step 3 (deploy + install the uploaded app).

**Reddit says the app is not approved**
Apps installed on subreddits with **fewer than 200 members** do not need review. Keep
your demo subreddit small. Do **not** run `npm run launch`.

**I broke the design and want to see it without Reddit**
```bash
VITE_MOCK=1 npm run dev:mock      # http://127.0.0.1:5273/game.html
```
Add `?demo=reveal` or `?demo=result` to jump straight to those screens.
