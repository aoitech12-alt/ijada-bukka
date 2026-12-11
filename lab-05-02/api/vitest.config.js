import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';

export default defineConfig({
  test: {
    // Read .env.test: tests use their OWN database, because they empty it.
    env: loadEnv('test', process.cwd(), ''),
    globalSetup: ['./tests/global-setup.js'],
    fileParallelism: false, // test files share one database: run them one at a time
  },
});
