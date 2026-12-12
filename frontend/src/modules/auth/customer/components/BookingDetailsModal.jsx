import Modal from '../../../../components/common/Modal.jsx';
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
 * Modal displaying full details for a single booking, including its preserved address snapshot.
 */
function BookingDetailsModal({
  booking,
  isOpen,
  onClose,
  onRequestCancel,
  isLoading = false,
}) {
  const canCancel = booking && CANCELLABLE_STATUSES.includes(booking.status);
  const snapshot = booking?.addressSnapshot || {};

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={booking ? `Booking ${booking.bookingReference}` : 'Booking Details'}
      description={booking ? `${booking.serviceName} (${booking.serviceCategory})` : ''}
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          {canCancel && onRequestCancel && (
            <Button
              type="button"
              variant="danger"
              onClick={() => onRequestCancel(booking)}
              disabled={isLoading}
            >
              Cancel Booking
            </Button>
          )}
        </>
      }
    >
      {booking && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
            <span className="text-sm font-medium text-text-secondary">
              Current Status
            </span>
            <BookingStatusBadge status={booking.status} />
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-text-secondary">Booking Reference</dt>
              <dd className="font-semibold text-text-primary mt-0.5">
                {booking.bookingReference}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-text-secondary">Service Category</dt>
              <dd className="font-semibold text-text-primary mt-0.5">
                {booking.serviceCategory}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-text-secondary">Scheduled Date</dt>
              <dd className="font-semibold text-text-primary mt-0.5">
                {formatBookingDate(booking.bookingDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-text-secondary">Time Slot</dt>
              <dd className="font-semibold text-text-primary mt-0.5">
                {booking.bookingTime}
              </dd>
            </div>
          </dl>

          {booking.description && (
            <div className="pt-3 border-t border-border">
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1">
                Problem Description
              </h4>
              <p className="text-sm text-text-primary leading-relaxed">
                {booking.description}
              </p>
            </div>
          )}

          <div className="pt-3 border-t border-border">
            <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
              Service Address Snapshot
            </h4>
            <div className="rounded-nm border border-border bg-background p-3.5 text-sm space-y-1">
              <p className="font-semibold text-text-primary">
                {snapshot.fullName}{' '}
                {snapshot.addressType ? `(${snapshot.addressType})` : ''}
              </p>
              <p className="text-text-primary">{snapshot.addressLine1}</p>
              {snapshot.addressLine2 && (
                <p className="text-text-secondary">{snapshot.addressLine2}</p>
              )}
              {snapshot.landmark && (
                <p className="text-xs text-text-secondary">
                  Landmark: {snapshot.landmark}
                </p>
              )}
              <p className="text-text-secondary">
                {[snapshot.city, snapshot.state, snapshot.postalCode]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              <p className="text-text-secondary">{snapshot.country}</p>
              <p className="font-medium text-text-primary pt-1">
                Phone: {snapshot.phone}
              </p>
            </div>
          </div>

          {booking.status === 'Cancelled' && (
            <div className="rounded-nm border border-danger/30 bg-danger-light px-3.5 py-2.5 text-sm text-danger">
              <p className="font-semibold">Booking Cancelled</p>
              {booking.cancellationReason && (
                <p className="mt-0.5">Reason: {booking.cancellationReason}</p>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

export default BookingDetailsModal;
