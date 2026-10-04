/**
 * Lists env vars required for Vercel bootstrap (matches src/main.ts assertRequiredEnv).
 * Usage: node scripts/verify-vercel-env.mjs
 * Loads backend-nest/.env when present (local only; set the same names in Vercel dashboard).
 */
import dotenv from 'dotenv';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env') });

const REQUIRED = ['DATABASE_URL', 'JWT_SECRET'];

const FOR_UPLOADS = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'CLOUDINARY_UPLOAD_PRESET',
];

const RECOMMENDED = ['CORS_ORIGIN'];

const missing = REQUIRED.filter((key) => !process.env[key]?.trim());
const missingUploads = FOR_UPLOADS.filter((key) => !process.env[key]?.trim());
const missingRecommended = RECOMMENDED.filter((key) => !process.env[key]?.trim());

if (missing.length) {
  console.error('Missing required for API boot (Vercel → Environment Variables):');
  for (const key of missing) console.error(`  - ${key}`);
  console.error('\nSee .env.example and VERCEL.md');
  process.exit(1);
}

console.log('Required env (boot): OK');
if (missingUploads.length) {
  console.warn('Missing Cloudinary (uploads disabled until set):', missingUploads.join(', '));
} else {
  console.log('Cloudinary env: OK');
}
if (missingRecommended.length) {
  console.warn('Recommended not set:', missingRecommended.join(', '));
} else {
  console.log('Recommended env: OK');
}
