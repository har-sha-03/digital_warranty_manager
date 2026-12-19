import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import { AppError } from './AppError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

export const ALLOWED_TYPES = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

// Do not trust the browser's mimetype alone: check the real file signature too.
const hasValidSignature = (file) => {
  const b = file.buffer;
  switch (file.mimetype) {
    case 'application/pdf':
      return b.subarray(0, 4).toString('latin1') === '%PDF';
    case 'image/jpeg':
      return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case 'image/png':
      return b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    case 'image/webp':
      return (
        b.subarray(0, 4).toString('latin1') === 'RIFF' &&
        b.subarray(8, 12).toString('latin1') === 'WEBP'
      );
    default:
      return false;
  }
};

export const storeFile = async (file, userId, req) => {
  if (!hasValidSignature(file))
    throw new AppError('The uploaded file is not a valid PDF, JPG, PNG or WEBP', 400);

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder: `digital-warranty-manager/${userId}`, resource_type: 'auto' },
          (err, result) => (err ? reject(err) : resolve(result.secure_url))
        )
        .end(file.buffer);
    });
  }

  // Development fallback: save on disk and serve from /uploads.
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const filename = `${crypto.randomUUID()}${ALLOWED_TYPES[file.mimetype]}`;
  await fs.promises.writeFile(path.join(UPLOAD_DIR, filename), file.buffer);
  const base = (process.env.SERVER_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  return `${base}/uploads/${filename}`;
};

// Removes a locally stored file. Cloudinary files are left untouched.
export const removeStoredFile = async (url) => {
  if (!url || !url.includes('/uploads/')) return;
  const filename = path.basename(new URL(url).pathname);
  await fs.promises.unlink(path.join(UPLOAD_DIR, filename)).catch(() => {});
};
