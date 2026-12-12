import { Link } from 'react-router-dom';
import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';
import BookingStatusBadge from './BookingStatusBadge.jsx';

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
 * Displays the customer's latest bookings with quick detail modal trigger and link to full history.
 */
function RecentBookings({ bookings = [], onViewBooking, onManageAddresses }) {
  return (
    <Card
      title="Recent Bookings"
      subtitle="Your latest service requests and statuses"
      headerAction={
        <Link
          to="/customer/bookings"
          className="text-sm font-semibold text-primary hover:underline nm-focus-ring rounded"
        >
          View All Bookings
        </Link>
      }
    >
      {bookings.length === 0 ? (
        <div className="py-6 text-center space-y-3">
          <p className="text-sm font-medium text-text-primary">
            You have no bookings yet.
          </p>
          <p className="text-sm text-text-secondary max-w-md mx-auto">
            Once service discovery and booking creation are connected, your upcoming and past
            service requests will appear here.
          </p>
          <div className="pt-1">
            <Button variant="outline" size="sm" onClick={onManageAddresses}>
              Manage Saved Addresses
            </Button>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {bookings.map((booking) => (
            <li
              key={booking.id}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-primary uppercase">
                    {booking.bookingReference}
                  </span>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <p className="text-sm font-semibold text-text-primary truncate">
                  {booking.serviceName}
                </p>
                <p className="text-xs text-text-secondary">
                  {formatBookingDate(booking.bookingDate)} &middot; {booking.bookingTime}
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onViewBooking(booking)}
                className="shrink-0 self-start sm:self-center"
              >
                View Details
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default RecentBookings;
