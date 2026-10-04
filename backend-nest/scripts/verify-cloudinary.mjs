/**
 * Checks Cloudinary: Admin ping + unsigned preset upload (same path as production).
 */
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v2 as cloudinary } from 'cloudinary';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env') });

const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const key = process.env.CLOUDINARY_API_KEY;
const secret = process.env.CLOUDINARY_API_SECRET;
const preset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim();

const missing = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_UPLOAD_PRESET'].filter(
  (name) => !process.env[name]?.trim(),
);
if (missing.length) {
  console.error('Missing env:', missing.join(', '));
  process.exit(1);
}

if (key && secret) {
  cloudinary.config({ cloud_name: cloud, api_key: key, api_secret: secret });
  await new Promise((resolve, reject) => {
    cloudinary.api.ping((err) => (err ? reject(err) : resolve()));
  });
  console.log('Admin ping: OK');
} else {
  console.log('Admin ping: skipped (no API key/secret)');
}

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

const form = new FormData();
form.append('file', new Blob([png], { type: 'image/png' }), 'test.png');
form.append('upload_preset', preset);
form.append('folder', 'products');

try {
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.error?.message ?? `HTTP ${res.status}`);
  }
  console.log('Upload test: OK (unsigned preset:', preset + ')');
  if (key && secret && result.public_id) {
    cloudinary.uploader.destroy(result.public_id, () => {});
  }
  process.exit(0);
} catch (error) {
  console.error('Upload test: FAILED', error.message);
  console.error('Check CLOUDINARY_UPLOAD_PRESET exists and is Unsigned in Cloudinary Console.');
  console.error('See backend-nest/CLOUDINARY.md for details.\n');
  process.exit(1);
}
