/**
 * Thin wrapper around the Devvit client runtime.
 *
 * Everything is dynamically imported so the game can also run in a plain
 * browser (local design preview) without the Reddit iframe bridge.
 */

type Ctx = {
  postId?: string | undefined;
  subredditName?: string | undefined;
  username?: string | undefined;
};

export async function getPostContext(): Promise<Ctx> {
  try {
    const mod = await import('@devvit/web/client');
    return mod.context ?? {};
  } catch {
    return {};
  }
}

export async function openComments(): Promise<boolean> {
  const ctx = await getPostContext();
  if (!ctx.postId || !ctx.subredditName) return false;
  const url = `https://www.reddit.com/r/${ctx.subredditName}/comments/${ctx.postId}`;
  try {
    const mod = await import('@devvit/web/client');
    mod.navigateTo(url);
    return true;
  } catch {
    window.open(url, '_blank', 'noopener');
    return true;
  }
}

/** Opens the full-screen "game" entrypoint from the inline post. */
export async function expandGame(nativeEvent: MouseEvent): Promise<void> {
  try {
    const mod = await import('@devvit/web/client');
    mod.requestExpandedMode(nativeEvent, 'game');
  } catch {
    // Local preview: just open the game page.
    window.location.href = '/game.html';
  }
}
