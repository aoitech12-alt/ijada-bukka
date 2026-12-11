import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development the React app runs on :5173 and the API on :3000.
    // The proxy forwards /api/... to the API, so the browser only ever
    // talks to one origin: no CORS errors, and the login cookie just works.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
