import multer from 'multer';
import { AppError } from '../utils/AppError.js';
import { ALLOWED_TYPES } from '../utils/fileStorage.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 2 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
    cb(new AppError('Only PDF, JPG, PNG or WEBP files are allowed', 400));
  },
});

export const productUploads = upload.fields([
  { name: 'bill', maxCount: 1 },
  { name: 'warrantyDocument', maxCount: 1 },
]);
