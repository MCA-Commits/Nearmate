import crypto from 'node:crypto';

/**
 * Generates a unique human-readable booking reference ID.
 * Format: NM-YYYYMMDD-XXXXXX (e.g., NM-20261212-A3F9B2)
 */
export function generateBookingId() {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `NM-${datePart}-${randomPart}`;
}
