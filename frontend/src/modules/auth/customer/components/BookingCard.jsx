import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';
import BookingStatusBadge from './BookingStatusBadge.jsx';

const CANCELLABLE_STATUSES = ['Pending', 'Accepted', 'Confirmed'];

function formatBookingDate(value) {
  if (!value) return 'Not specified';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Displays a summary card for a customer's booking with quick details and cancel actions.
 */
function BookingCard({ booking, onViewDetails, onCancelBooking, isBusy = false }) {
  const canCancel = CANCELLABLE_STATUSES.includes(booking.status);
  const snapshot = booking.addressSnapshot || {};
  const locationSummary = [snapshot.city, snapshot.state, snapshot.postalCode]
    .filter(Boolean)
    .join(', ');

  return (
    <Card
      hoverable
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onViewDetails(booking)}
            disabled={isBusy}
          >
            View Details
          </Button>

          {canCancel && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => onCancelBooking(booking)}
              disabled={isBusy}
            >
              Cancel Booking
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide">
              {booking.bookingReference}
            </p>
            <h3 className="text-base font-semibold text-text-primary truncate mt-0.5">
              {booking.serviceName}
            </h3>
            <p className="text-xs text-text-secondary">{booking.serviceCategory}</p>
          </div>

          <BookingStatusBadge status={booking.status} />
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm pt-1 border-t border-border">
          <div>
            <dt className="text-xs text-text-secondary">Scheduled Date</dt>
            <dd className="font-medium text-text-primary">
              {formatBookingDate(booking.bookingDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-secondary">Time Slot</dt>
            <dd className="font-medium text-text-primary">
              {booking.bookingTime || 'Not specified'}
            </dd>
          </div>
          {locationSummary && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-text-secondary">Service Location</dt>
              <dd className="font-medium text-text-primary truncate">
                {snapshot.addressLine1 ? `${snapshot.addressLine1}, ` : ''}
                {locationSummary}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </Card>
  );
}

export default BookingCard;
