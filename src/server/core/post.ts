import { reddit } from '@devvit/web/server';
import { utcDate } from './questions';

export const createPost = async () => {
  const date = utcDate();
  return await reddit.submitCustomPost({
    title: `SWAY · ${date} — how well do you read the room?`,
  });
};
