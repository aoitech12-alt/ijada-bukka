import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.js';

export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: 'jsdom',          // a pretend browser inside Node
    setupFiles: ['./src/test/setup.js'],
  },
}));
