import {
  BOOKING_TYPE_BADGE_STYLES,
  STATUS_BADGE_STYLES,
} from '../utils/bookingConstants.js';

export function BookingStatus({ status, className = '' }) {
  const style = STATUS_BADGE_STYLES[status] || 'bg-slate-100 text-text-secondary border-border';
  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        style,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {status}
    </span>
  );
}

export function BookingTypeBadge({ bookingType, className = '' }) {
  const style = BOOKING_TYPE_BADGE_STYLES[bookingType] || 'bg-slate-100 text-text-secondary border-border';
  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        style,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {bookingType}
    </span>
  );
}

export default BookingStatus;
