import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CalendarClock, MapPin, MessageSquare, RefreshCw, XCircle } from 'lucide-react';
import BookingShell from '../components/BookingShell.jsx';
import BookingTimeline from '../components/BookingTimeline.jsx';
import ProviderDetails from '../components/ProviderDetails.jsx';
import ReviewForm from '../components/ReviewForm.jsx';
import { BookingStatus, BookingTypeBadge } from '../components/BookingStatus.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Input from '../../../components/common/Input.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Loader from '../../../components/common/Loader.jsx';
import {
  acceptBooking,
  cancelBooking,
  getBookingById,
  rejectBooking,
  rescheduleBooking,
  updateBookingStatus,
} from '../services/bookingService.js';
import { createReview, getMyReviews } from '../services/reviewService.js';
import { getActiveUser, resolveImageUrl } from '../services/apiClient.js';
import { CANCELLABLE_STATUSES, RESCHEDULABLE_STATUSES } from '../utils/bookingConstants.js';
import { formatCurrency, formatDateTime } from '../utils/formatters.js';
import { useBookingSocket } from '../hooks/useBookingSocket.js';

function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const activeUser = getActiveUser();

  const [booking, setBooking] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState(null);
  const [busy, setBusy] = useState(false);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState('');

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const loadBooking = useCallback(async () => {
    setError('');
    try {
      const data = await getBookingById(id);
      setBooking(data);

      if (data.status === 'Completed' && data.customerId === activeUser.id) {
        try {
          const myReviews = await getMyReviews();
          const found = (myReviews || []).find((r) => r.bookingId === data.bookingId);
          setExistingReview(found || null);
        } catch {
          // ignore review fetch errors
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, activeUser.id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  useBookingSocket({
    bookingId: id,
    onEvent: {
      'booking:updated': (updated) => {
        if (updated?.bookingId === id || updated?._id === id) {
          setBooking(updated);
        }
      },
    },
  });

  const runAction = async (fn) => {
    setBusy(true);
    setBanner(null);
    try {
      const res = await fn();
      setBanner({ type: 'success', text: res.message || 'Booking updated.' });
      await loadBooking();
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleReviewSubmit = async (payload) => {
    setBusy(true);
    setBanner(null);
    try {
      const res = await createReview(payload);
      setExistingReview(res.data?.review);
      setBanner({ type: 'success', text: 'Thank you! Your review has been published.' });
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const isCustomer = booking && booking.customerId === activeUser.id;
  const isProvider = booking && (booking.providerId === activeUser.id || (booking.isEmergencyBroadcast && booking.status === 'Pending' && activeUser.role === 'provider'));

  return (
    <BookingShell
      pageTitle={booking ? `Booking ${booking.bookingId}` : 'Booking Details'}
      pageSubtitle={booking ? `${booking.serviceName} · ${booking.bookingType}` : 'Live status & communication'}
      pageActions={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={loadBooking}
          >
            Refresh
          </Button>
          {booking?.providerId && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<MessageSquare className="w-4 h-4" />}
              onClick={() => navigate(`/messages?bookingId=${booking.bookingId}`)}
            >
              Open Chat
            </Button>
          )}
        </div>
      }
    >
      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader size="lg" showLabel label="Loading booking details..." />
        </div>
      ) : error ? (
        <Card>
          <div className="text-center py-8 space-y-3">
            <p className="text-sm text-danger font-medium">{error}</p>
            <Button variant="outline" onClick={() => navigate('/bookings')}>
              Back to Bookings
            </Button>
          </div>
        </Card>
      ) : (
        booking && (
          <div className="space-y-6">
            {banner && (
              <div
                className={[
                  'p-4 rounded-nm-lg border text-sm font-medium',
                  banner.type === 'error'
                    ? 'bg-danger-light border-danger/20 text-danger'
                    : 'bg-success-light border-success/20 text-success',
                ].join(' ')}
              >
                {banner.text}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card
                  title="Service Request Summary"
                  headerAction={
                    <div className="flex items-center gap-2">
                      <BookingTypeBadge bookingType={booking.bookingType} />
                      <BookingStatus status={booking.status} />
                    </div>
                  }
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-3.5 rounded-nm bg-background border border-border text-sm">
                      <div>
                        <p className="text-xs text-text-secondary">Service</p>
                        <p className="font-semibold text-text-primary">{booking.serviceName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary">Estimated Price</p>
                        <p className="font-semibold text-primary">
                          {booking.servicePrice > 0 ? formatCurrency(booking.servicePrice) : 'On inspection'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary">Schedule</p>
                        <p className="font-semibold text-text-primary">
                          {booking.scheduledDate
                            ? `${booking.scheduledDate} ${booking.scheduledTime || ''}`.trim()
                            : formatDateTime(booking.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1">
                        Problem Description
                      </h4>
                      <p className="text-sm text-text-primary whitespace-pre-wrap">
                        {booking.problemDescription}
                      </p>
                    </div>

                    {booking.problemImages?.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">
                          Uploaded Photographs
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {booking.problemImages.map((img, idx) => (
                            <a
                              key={img.url + idx}
                              href={resolveImageUrl(img.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-nm overflow-hidden border border-border hover:opacity-90"
                            >
                              <img
                                src={resolveImageUrl(img.url)}
                                alt={img.originalName || `Problem photo ${idx + 1}`}
                                className="w-full h-24 object-cover"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 border-t border-border flex items-start gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-text-primary">
                          {booking.serviceLocation?.address}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {[
                            booking.serviceLocation?.landmark,
                            booking.serviceLocation?.city,
                            booking.serviceLocation?.pincode,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card title="Booking Status Timeline" subtitle="Real-time progress from submission to completion">
                  <BookingTimeline booking={booking} />
                </Card>

                {booking.status === 'Completed' && isCustomer && (
                  <Card title="Rate & Review Service" subtitle="Share your experience with this provider">
                    {existingReview ? (
                      <div className="p-4 rounded-nm bg-success-light/60 border border-success/20 space-y-1">
                        <p className="text-sm font-semibold text-success">
                          Review Submitted ({existingReview.rating}/5 Stars)
                        </p>
                        <p className="text-sm text-text-primary">{existingReview.feedback}</p>
                      </div>
                    ) : (
                      <ReviewForm
                        booking={booking}
                        onSubmit={handleReviewSubmit}
                        submitting={busy}
                      />
                    )}
                  </Card>
                )}
              </div>

              <div className="space-y-6">
                <Card title="Provider Information">
                  <ProviderDetails
                    provider={
                      booking.providerId
                        ? {
                            id: booking.providerId,
                            businessName: booking.providerName || 'Assigned Provider',
                            phone: booking.providerPhone,
                            whatsapp: booking.providerWhatsapp,
                            rating: booking.providerRating,
                            verified: true,
                          }
                        : null
                    }
                    servicePrice={booking.servicePrice}
                    bookingId={booking.bookingId}
                    showContactActions={Boolean(booking.providerId)}
                  />
                </Card>

                <Card title="Booking Actions">
                  <div className="space-y-2.5">
                    {isCustomer && RESCHEDULABLE_STATUSES.includes(booking.status) && (
                      <Button
                        fullWidth
                        variant="outline"
                        leftIcon={<CalendarClock className="w-4 h-4" />}
                        onClick={() => {
                          setRescheduleDate(booking.scheduledDate || '');
                          setRescheduleTime(booking.scheduledTime || '');
                          setRescheduleReason('');
                          setRescheduleModalOpen(true);
                        }}
                      >
                        Reschedule Booking
                      </Button>
                    )}

                    {isCustomer && CANCELLABLE_STATUSES.includes(booking.status) && (
                      <Button
                        fullWidth
                        variant="danger"
                        leftIcon={<XCircle className="w-4 h-4" />}
                        onClick={() => {
                          setCancelReason('');
                          setCancelModalOpen(true);
                        }}
                      >
                        Cancel Booking
                      </Button>
                    )}

                    {isProvider && booking.status === 'Pending' && (
                      <>
                        <Button
                          fullWidth
                          variant="primary"
                          loading={busy}
                          onClick={() => runAction(() => acceptBooking(booking.bookingId))}
                        >
                          Accept Request
                        </Button>
                        {!booking.isEmergencyBroadcast && (
                          <Button
                            fullWidth
                            variant="danger"
                            disabled={busy}
                            onClick={() => {
                              setRejectReason('');
                              setRejectModalOpen(true);
                            }}
                          >
                            Reject Request
                          </Button>
                        )}
                      </>
                    )}

                    {isProvider && booking.status === 'Accepted' && (
                      <Button
                        fullWidth
                        variant="secondary"
                        loading={busy}
                        onClick={() =>
                          runAction(() => updateBookingStatus(booking.bookingId, { status: 'Confirmed' }))
                        }
                      >
                        Mark as Confirmed
                      </Button>
                    )}

                    {isProvider && (booking.status === 'Accepted' || booking.status === 'Confirmed') && (
                      <Button
                        fullWidth
                        variant="primary"
                        loading={busy}
                        onClick={() =>
                          runAction(() => updateBookingStatus(booking.bookingId, { status: 'On the way' }))
                        }
                      >
                        Mark as On the way
                      </Button>
                    )}

                    {isProvider && booking.status === 'On the way' && (
                      <Button
                        fullWidth
                        variant="primary"
                        loading={busy}
                        onClick={() =>
                          runAction(() => updateBookingStatus(booking.bookingId, { status: 'In progress' }))
                        }
                      >
                        Mark as In progress
                      </Button>
                    )}

                    {isProvider && booking.status === 'In progress' && (
                      <Button
                        fullWidth
                        variant="primary"
                        loading={busy}
                        onClick={() =>
                          runAction(() => updateBookingStatus(booking.bookingId, { status: 'Completed' }))
                        }
                      >
                        Mark as Completed
                      </Button>
                    )}
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )
      )}

      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Booking"
        description="Please confirm why you want to cancel this booking."
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelModalOpen(false)}>
              Keep Booking
            </Button>
            <Button
              variant="danger"
              loading={busy}
              onClick={async () => {
                await runAction(() =>
                  cancelBooking(booking.bookingId, cancelReason || 'Cancelled by customer')
                );
                setCancelModalOpen(false);
              }}
            >
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <Input
          label="Cancellation Reason"
          placeholder="Optional reason..."
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </Modal>

      <Modal
        isOpen={rescheduleModalOpen}
        onClose={() => setRescheduleModalOpen(false)}
        title="Reschedule Booking"
        description="Choose a new future date and time. Your provider will be notified to confirm."
        footer={
          <>
            <Button variant="outline" onClick={() => setRescheduleModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={busy}
              onClick={async () => {
                await runAction(() =>
                  rescheduleBooking(booking.bookingId, {
                    scheduledDate: rescheduleDate,
                    scheduledTime: rescheduleTime,
                    reason: rescheduleReason,
                  })
                );
                setRescheduleModalOpen(false);
              }}
            >
              Request Reschedule
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            type="date"
            label="New Date"
            value={rescheduleDate}
            onChange={(e) => setRescheduleDate(e.target.value)}
            required
          />
          <Input
            type="time"
            label="New Time"
            value={rescheduleTime}
            onChange={(e) => setRescheduleTime(e.target.value)}
            required
          />
          <Input
            label="Reason"
            placeholder="Optional note for provider..."
            value={rescheduleReason}
            onChange={(e) => setRescheduleReason(e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Booking Request"
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={busy}
              onClick={async () => {
                await runAction(() => rejectBooking(booking.bookingId, rejectReason));
                setRejectModalOpen(false);
              }}
            >
              Confirm Rejection
            </Button>
          </>
        }
      >
        <Input
          label="Rejection Reason"
          placeholder="Explain why you cannot take this job..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          required
        />
      </Modal>
    </BookingShell>
  );
}

export default BookingDetails;
