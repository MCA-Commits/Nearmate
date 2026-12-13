import multer from 'multer';
import { AppError } from '../modules/booking/utils/bookingResponse.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new AppError(
        'Invalid image type. Only JPG, PNG, and WEBP photographs are allowed.',
        400
      )
    );
  }
  return cb(null, true);
}

export const uploadProblemImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 5,
  },
}).array('problemImages', 5);
