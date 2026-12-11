import { execFileSync } from 'node:child_process';
import { loadEnv } from 'vite';

// Runs once before all tests: bring the test database's tables up to date.
export default function setup() {
  const env = { ...process.env, ...loadEnv('test', process.cwd(), '') };
  if (!/test/.test(env.DATABASE_URL ?? '')) {
    throw new Error('Refusing to run: DATABASE_URL in .env.test must point at a database with "test" in its name.');
  }
  execFileSync('node', ['db/migrate.js'], { env, stdio: 'inherit' });
}
