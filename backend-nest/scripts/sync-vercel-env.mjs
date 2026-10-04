/**
 * Push env vars from backend-nest/.env to Vercel (Production + Preview).
 * Prerequisites: `npx vercel login` and `npx vercel link` in backend-nest.
 *
 * Usage: node scripts/sync-vercel-env.mjs
 */
import dotenv from 'dotenv';
import { execSync } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
dotenv.config({ path: join(root, '.env') });

const KEYS = [
  'DATABASE_URL',
  'JWT_SECRET',
  'CORS_ORIGIN',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'CLOUDINARY_UPLOAD_PRESET',
];

function addEnv(name, value, target) {
  execSync(`npx vercel env add ${name} ${target} --force`, {
    cwd: root,
    input: value,
    stdio: ['pipe', 'inherit', 'inherit'],
    env: process.env,
  });
}

const toSync = KEYS.filter((key) => process.env[key]?.trim());
if (!toSync.length) {
  console.error('No values in .env to sync. Copy .env.example → .env and fill in values.');
  process.exit(1);
}

console.log('Syncing to Vercel:', toSync.join(', '));
for (const key of toSync) {
  const value = process.env[key].trim();
  for (const target of ['production', 'preview']) {
    console.log(`→ ${key} (${target})`);
    addEnv(key, value, target);
  }
}
console.log('Done. Redeploy: npx vercel --prod');
