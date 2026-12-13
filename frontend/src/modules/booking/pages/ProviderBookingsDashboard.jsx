import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Clock,
  MessageSquare,
  XCircle,
} from 'lucide-react';
import BookingShell from '../components/BookingShell.jsx';
import BookingCard from '../components/BookingCard.jsx';
import BookingFilters from '../components/BookingFilters.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Loader from '../../../components/common/Loader.jsx';
import {
  acceptBooking,
  getProviderBookings,
  rejectBooking,
  updateBookingStatus,
} from '../services/bookingService.js';
import { getConversations } from '../services/messageService.js';
import { useBookingSocket } from '../hooks/useBookingSocket.js';

function ProviderBookingsDashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState({
    newRequests: 0,
    accepted: 0,
    active: 0,
    completed: 0,
    rejected: 0,
  });
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [bookingType, setBookingType] = useState('All');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState(null);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const loadProviderData = useCallback(async () => {
    try {
      const [provRes, convRes] = await Promise.all([
        getProviderBookings({ search, status, bookingType, sort }),
        getConversations(),
      ]);
      setBookings(provRes?.bookings || []);
      setSummary(
        provRes?.summary || { newRequests: 0, accepted: 0, active: 0, completed: 0, rejected: 0 }
      );
      setConversations((convRes || []).slice(0, 4));
    } catch (err) {
      setFeedbackBanner({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [search, status, bookingType, sort]);

  useEffect(() => {
    loadProviderData();
  }, [loadProviderData]);

  useBookingSocket({
    onEvent: {
      'booking:new': () => loadProviderData(),
      'booking:emergency': () => loadProviderData(),
      'booking:emergency_claimed': () => loadProviderData(),
      'booking:updated': () => loadProviderData(),
      'chat:message': () => loadProviderData(),
    },
  });

  const handleAccept = async (booking) => {
    setActionLoadingId(booking.bookingId);
    setFeedbackBanner(null);
    try {
      const res = await acceptBooking(booking.bookingId);
      setFeedbackBanner({ type: 'success', text: res.message });
      await loadProviderData();
    } catch (err) {
      setFeedbackBanner({ type: 'error', text: err.message });
    } finally {
      setActionLoadingId('');
    }
  };

  const handleStatusUpdate = async (booking, nextStatus) => {
    setActionLoadingId(booking.bookingId);
    setFeedbackBanner(null);
    try {
      const res = await updateBookingStatus(booking.bookingId, { status: nextStatus });
      setFeedbackBanner({ type: 'success', text: res.message });
      await loadProviderData();
    } catch (err) {
      setFeedbackBanner({ type: 'error', text: err.message });
    } finally {
      setActionLoadingId('');
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectionReason.trim()) {
      setRejectError('Please provide a reason for rejecting this request.');
      return;
    }
    setActionLoadingId(rejectTarget.bookingId);
    try {
      const res = await rejectBooking(rejectTarget.bookingId, rejectionReason.trim());
      setFeedbackBanner({ type: 'success', text: res.message });
      setRejectTarget(null);
      setRejectionReason('');
      setRejectError('');
      await loadProviderData();
    } catch (err) {
      setRejectError(err.message);
    } finally {
      setActionLoadingId('');
    }
  };

  const emergencyPendingCount = bookings.filter(
    (b) => b.isEmergencyBroadcast && b.status === 'Pending'
  ).length;

  return (
    <BookingShell
      pageTitle="Provider Booking Management"
      pageSubtitle="Accept incoming requests, claim nearby emergency broadcasts, and update live job progress."
      pageActions={
        <Button
          variant="outline"
          leftIcon={<MessageSquare className="w-4 h-4" />}
          onClick={() => navigate('/messages')}
        >
          Customer Messages
        </Button>
      }
    >
      <div className="space-y-6">
        {feedbackBanner && (
          <div
            className={[
              'p-4 rounded-nm-lg border text-sm font-medium',
              feedbackBanner.type === 'error'
                ? 'bg-danger-light border-danger/20 text-danger'
                : 'bg-success-light border-success/20 text-success',
            ].join(' ')}
          >
            {feedbackBanner.text}
          </div>
        )}

        {emergencyPendingCount > 0 && (
          <div className="p-4 rounded-nm-lg bg-danger-light border border-danger/30 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-danger shrink-0" />
            <p className="text-sm font-semibold text-danger">
              {emergencyPendingCount} urgent emergency broadcast request(s) nearby! First eligible provider to accept is assigned.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'New Requests', value: summary.newRequests, icon: Clock, tone: 'text-warning bg-warning-light' },
            { label: 'Accepted', value: summary.accepted, icon: Briefcase, tone: 'text-primary bg-primary-light' },
            { label: 'Active Services', value: summary.active, icon: Clock, tone: 'text-primary bg-primary-light' },
            { label: 'Completed', value: summary.completed, icon: CheckCircle2, tone: 'text-success bg-success-light' },
            { label: 'Rejected', value: summary.rejected, icon: XCircle, tone: 'text-danger bg-danger-light' },
          ].map((stat) => (
            <Card key={stat.label} padding="sm" hoverable>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-text-secondary">{stat.label}</p>
                  <p className="text-2xl font-bold text-text-primary mt-1">{stat.value}</p>
                </div>
                <div className={['w-9 h-9 rounded-nm flex items-center justify-center', stat.tone].join(' ')}>
                  <stat.icon className="w-4 h-4" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card padding="sm">
          <BookingFilters
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            bookingType={bookingType}
            onBookingTypeChange={setBookingType}
            sort={sort}
            onSortChange={setSort}
          />
        </Card>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader size="lg" showLabel label="Loading provider bookings..." />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {bookings.length === 0 ? (
                <Card>
                  <p className="text-sm text-text-secondary text-center py-8">
                    No booking requests match your current filters.
                  </p>
                </Card>
              ) : (
                bookings.map((booking) => {
                  const isBusy = actionLoadingId === booking.bookingId;
                  return (
                    <BookingCard
                      key={booking.bookingId}
                      booking={booking}
                      role="provider"
                      onViewDetails={(b) => navigate(`/bookings/${b.bookingId}`)}
                      onOpenChat={(b) => navigate(`/messages?bookingId=${b.bookingId}`)}
                      actions={
                        <>
                          {booking.status === 'Pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="primary"
                                loading={isBusy}
                                onClick={() => handleAccept(booking)}
                              >
                                Accept
                              </Button>
                              {!booking.isEmergencyBroadcast && (
                                <Button
                                  size="sm"
                                  variant="danger"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setRejectTarget(booking);
                                    setRejectionReason('');
                                    setRejectError('');
                                  }}
                                >
                                  Reject
                                </Button>
                              )}
                            </>
                          )}
                          {booking.status === 'Accepted' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              loading={isBusy}
                              onClick={() => handleStatusUpdate(booking, 'Confirmed')}
                            >
                              Confirm
                            </Button>
                          )}
                          {(booking.status === 'Accepted' || booking.status === 'Confirmed') && (
                            <Button
                              size="sm"
                              variant="primary"
                              loading={isBusy}
                              onClick={() => handleStatusUpdate(booking, 'On the way')}
                            >
                              On the way
                            </Button>
                          )}
                          {booking.status === 'On the way' && (
                            <Button
                              size="sm"
                              variant="primary"
                              loading={isBusy}
                              onClick={() => handleStatusUpdate(booking, 'In progress')}
                            >
                              In progress
                            </Button>
                          )}
                          {booking.status === 'In progress' && (
                            <Button
                              size="sm"
                              variant="primary"
                              loading={isBusy}
                              onClick={() => handleStatusUpdate(booking, 'Completed')}
                            >
                              Complete
                            </Button>
                          )}
                        </>
                      }
                    />
                  );
                })
              )}
            </div>

            <div>
              <Card
                title="Recent Customer Messages"
                headerAction={
                  <Button size="sm" variant="outline" onClick={() => navigate('/messages')}>
                    Inbox
                  </Button>
                }
              >
                {conversations.length === 0 ? (
                  <p className="text-sm text-text-secondary">No customer messages yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {conversations.map((conv) => (
                      <li
                        key={conv.bookingId}
                        className="p-3 rounded-nm bg-background border border-border flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-text-primary truncate">
                            {conv.counterpartName}
                          </p>
                          <p className="text-xs text-text-secondary truncate">
                            {conv.lastMessage || `${conv.bookingId} · ${conv.serviceName}`}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/messages?bookingId=${conv.bookingId}`)}
                        >
                          Reply
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Booking Request"
        description={
          rejectTarget
            ? `Provide a clear reason for declining ${rejectTarget.bookingId}. This will be saved in booking history.`
            : ''
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={Boolean(actionLoadingId)}
              onClick={handleConfirmReject}
            >
              Confirm Rejection
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <label htmlFor="rejection-reason" className="block text-sm font-medium text-text-primary">
            Rejection Reason <span className="text-danger">*</span>
          </label>
          <textarea
            id="rejection-reason"
            rows={3}
            placeholder="e.g., Currently out of service area or fully booked for this slot..."
            value={rejectionReason}
            onChange={(e) => {
              setRejectionReason(e.target.value);
              setRejectError('');
            }}
            className="w-full p-3 rounded-nm bg-surface border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-danger/20 focus:border-danger"
          />
          {rejectError && <p className="text-xs font-medium text-danger">{rejectError}</p>}
        </div>
      </Modal>
    </BookingShell>
  );
}

export default ProviderBookingsDashboard;
