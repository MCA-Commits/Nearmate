const STATUS_STYLES = {
  Pending: 'bg-warning-light text-text-primary',
  Accepted: 'bg-primary-light text-primary',
  Confirmed: 'bg-primary-light text-primary',
  'On the way': 'bg-warning-light text-text-primary',
  'In progress': 'bg-primary-light text-primary',
  Completed: 'bg-success-light text-success',
  Cancelled: 'bg-danger-light text-danger',
  Rejected: 'bg-danger-light text-danger',
};

/**
 * Displays a semantic status pill for NearMate booking statuses.
 */
function BookingStatusBadge({ status = 'Pending' }) {
  const styleClass = STATUS_STYLES[status] || 'bg-background text-text-secondary';

  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0',
        styleClass,
      ].join(' ')}
    >
      {status}
    </span>
  );
}

export default BookingStatusBadge;
