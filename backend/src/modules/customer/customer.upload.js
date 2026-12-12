import path from 'node:path';
import multer from 'multer';
import {
  ALLOWED_PHOTO_EXTENSIONS,
  ALLOWED_PHOTO_MIME_TYPES,
  MAX_PHOTO_SIZE_BYTES,
} from './customer.constants.js';

function createUploadError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PHOTO_SIZE_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    const mimetype = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();

    if (
      !ALLOWED_PHOTO_MIME_TYPES.includes(mimetype) ||
      !ALLOWED_PHOTO_EXTENSIONS.includes(ext)
    ) {
      return cb(
        createUploadError(
          'Unsupported file format. Only JPG, JPEG, PNG, and WEBP images are allowed.'
        )
      );
    }

    return cb(null, true);
  },
});

/**
 * Express middleware handling single multipart image upload under field name "photo".
 */
export function handlePhotoUploadMiddleware(req, res, next) {
  upload.single('photo')(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(
          createUploadError('File size exceeds the 5 MB maximum limit.')
        );
      }
      return next(createUploadError(err.message || 'Invalid file upload.'));
    }

    return next(err);
  });
}

export default handlePhotoUploadMiddleware;
