import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

/**
 * Local design preview. Run with:
 *   VITE_MOCK=1 npm run dev:mock
 * Serves src/client/game.html with the mock data layer — no Reddit login needed.
 */
export default defineConfig({
  root: 'src/client',
  plugins: [react(), tailwind()],
  server: { port: 5273, strictPort: true, host: '127.0.0.1' },
});
