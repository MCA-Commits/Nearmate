import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';
import Input from '../../../../components/common/Input.jsx';
import Loader from '../../../../components/common/Loader.jsx';
import Modal from '../../../../components/common/Modal.jsx';
import BookingCard from '../components/BookingCard.jsx';
import BookingDetailsModal from '../components/BookingDetailsModal.jsx';
import customerBookingService from '../../../../services/customerBookingService.js';
import { getCustomerNavLinks, getCustomerSidebarItems } from '../utils/customerNav.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const UPCOMING_STATUSES = [
  'Pending',
  'Accepted',
  'Confirmed',
  'On the way',
  'In progress',
];

/**
 * NearMate Customer Booking History & Management Page (Module 1).
 * Route: /customer/bookings
 */
function CustomerBookings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await customerBookingService.listBookings();
      setBookings(result.bookings);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load your booking history.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const upcomingBookings = useMemo(
    () => bookings.filter((item) => UPCOMING_STATUSES.includes(item.status)),
    [bookings]
  );

  const pastBookings = useMemo(
    () => bookings.filter((item) => !UPCOMING_STATUSES.includes(item.status)),
    [bookings]
  );

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleViewDetails = async (booking) => {
    setSelectedBooking(booking);
    try {
      const result = await customerBookingService.getBooking(booking.id);
      if (result.booking) {
        setSelectedBooking(result.booking);
      }
    } catch {
      // Keep summary data visible if detail refresh fails
    }
  };

  const handleOpenCancel = (booking) => {
    setSelectedBooking(null);
    setCancelTarget(booking);
    setCancelReason('');
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget?.id) return;
    setIsCancelling(true);
    setNotice(null);
    try {
      const result = await customerBookingService.cancelBooking(
        cancelTarget.id,
        cancelReason.trim()
      );
      setNotice({
        type: 'success',
        message: result.message || 'Booking cancelled successfully.',
      });
      setCancelTarget(null);
      setCancelReason('');
      await loadBookings();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err?.message || 'Unable to cancel booking.',
      });
    } finally {
      setIsCancelling(false);
    }
  };

  const navLinks = getCustomerNavLinks('bookings', navigate);
  const sidebarItems = getCustomerSidebarItems('bookings', navigate);

  return (
    <DashboardLayout
      navLinks={navLinks}
      sidebarItems={sidebarItems}
      brandHref="/customer/profile"
      onBrandClick={(event) => {
        event.preventDefault();
        navigate('/customer/profile');
      }}
      pageTitle="Booking History"
      pageSubtitle="Track upcoming service requests, review past bookings, or cancel eligible bookings."
      pageActions={
        <Button
          variant="outline"
          size="md"
          onClick={loadBookings}
          disabled={isLoading}
        >
          Refresh
        </Button>
      }
      navbarRightContent={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
            {user?.email || 'Customer'}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            loading={isSigningOut}
          >
            Sign Out
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <Card padding="lg">
          <div className="py-12 flex justify-center">
            <Loader size="lg" showLabel label="Loading your booking history..." />
          </div>
        </Card>
      ) : loadError ? (
        <Card
          title="Unable to Load Bookings"
          subtitle="We could not retrieve your booking history from the server."
        >
          <div className="space-y-4">
            <p role="alert" className="text-sm text-danger font-medium">
              {loadError}
            </p>
            <Button variant="primary" size="sm" onClick={loadBookings}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {notice?.message && (
            <div
              role={notice.type === 'error' ? 'alert' : 'status'}
              className={[
                'rounded-nm border px-4 py-3 text-sm flex items-center justify-between gap-3',
                notice.type === 'error'
                  ? 'bg-danger-light border-danger/30 text-danger'
                  : 'bg-success-light border-success/30 text-success',
              ].join(' ')}
            >
              <p>{notice.message}</p>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-xs font-semibold text-primary hover:underline shrink-0 nm-focus-ring rounded"
              >
                Dismiss
              </button>
            </div>
          )}

          {bookings.length === 0 ? (
            <Card padding="lg">
              <div className="py-8 text-center space-y-3 max-w-md mx-auto">
                <h3 className="text-lg font-semibold text-text-primary">
                  No bookings found
                </h3>
                <p className="text-sm text-text-secondary">
                  You have not placed any service bookings yet. Service discovery and new booking
                  creation will be available once the Provider and Booking modules are connected.
                </p>
                <div className="pt-2">
                  <Button
                    variant="outline"
                    onClick={() => navigate('/customer/addresses')}
                  >
                    Manage Saved Addresses
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <>
              <section className="space-y-4" aria-labelledby="upcoming-bookings-heading">
                <div className="flex items-center justify-between">
                  <h2
                    id="upcoming-bookings-heading"
                    className="text-lg font-semibold text-text-primary"
                  >
                    Upcoming &amp; Active Bookings ({upcomingBookings.length})
                  </h2>
                </div>

                {upcomingBookings.length === 0 ? (
                  <Card>
                    <p className="text-sm text-text-secondary">
                      You have no upcoming or active bookings right now.
                    </p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {upcomingBookings.map((booking) => (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        onViewDetails={handleViewDetails}
                        onCancelBooking={handleOpenCancel}
                        isBusy={isCancelling}
                      />
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-4" aria-labelledby="past-bookings-heading">
                <div className="flex items-center justify-between">
                  <h2
                    id="past-bookings-heading"
                    className="text-lg font-semibold text-text-primary"
                  >
                    Past Bookings ({pastBookings.length})
                  </h2>
                </div>

                {pastBookings.length === 0 ? (
                  <Card>
                    <p className="text-sm text-text-secondary">
                      No completed, cancelled, or rejected bookings yet.
                    </p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {pastBookings.map((booking) => (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        onViewDetails={handleViewDetails}
                        onCancelBooking={handleOpenCancel}
                        isBusy={isCancelling}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}

      <BookingDetailsModal
        booking={selectedBooking}
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        onRequestCancel={handleOpenCancel}
        isLoading={isCancelling}
      />

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => (isCancelling ? undefined : setCancelTarget(null))}
        title="Cancel Booking"
        description={
          cancelTarget
            ? `Are you sure you want to cancel booking ${cancelTarget.bookingReference} (${cancelTarget.serviceName})?`
            : ''
        }
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelTarget(null)}
              disabled={isCancelling}
            >
              Keep Booking
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleConfirmCancel}
              loading={isCancelling}
            >
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-text-secondary">
            Cancelled bookings cannot be restored. You can optionally add a reason below.
          </p>
          <Input
            id="cancel-booking-reason"
            name="reason"
            label="Cancellation Reason (Optional)"
            placeholder="e.g., Schedule changed"
            maxLength={250}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            disabled={isCancelling}
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
}

export default CustomerBookings;
