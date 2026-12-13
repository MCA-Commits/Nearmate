import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CalendarPlus, CheckCircle2, Clock, XCircle } from 'lucide-react';
import BookingShell from '../components/BookingShell.jsx';
import BookingCard from '../components/BookingCard.jsx';
import NotificationItem from '../components/NotificationItem.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import { getMyBookings } from '../services/bookingService.js';
import { getNotifications, markNotificationRead } from '../services/notificationService.js';
import { useBookingSocket } from '../hooks/useBookingSocket.js';

function StatTile({ label, value, icon, tone = 'primary' }) {
  const Icon = icon;
  const toneClasses = {
    primary: 'bg-primary-light text-primary',
    warning: 'bg-warning-light text-warning',
    success: 'bg-success-light text-success',
    danger: 'bg-danger-light text-danger',
  };

  return (
    <Card padding="sm" hoverable>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-text-secondary">{label}</p>
          <p className="text-2xl font-bold text-text-primary mt-1">{value}</p>
        </div>
        <div className={['w-10 h-10 rounded-nm flex items-center justify-center', toneClasses[tone]].join(' ')}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
}

function BookingDashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    active: 0,
    completed: 0,
    cancelled: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const [bookingRes, notifRes] = await Promise.all([
        getMyBookings({ sort: 'newest' }),
        getNotifications(),
      ]);
      setBookings(bookingRes?.bookings || []);
      setSummary(
        bookingRes?.summary || { total: 0, pending: 0, active: 0, completed: 0, cancelled: 0 }
      );
      setNotifications((notifRes?.notifications || []).slice(0, 4));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useBookingSocket({
    onEvent: {
      'booking:updated': () => loadDashboard(),
      'notification:new': () => loadDashboard(),
    },
  });

  const upcomingScheduled = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.bookingType === 'Scheduled Booking' &&
          ['Pending', 'Accepted', 'Confirmed'].includes(b.status)
      ),
    [bookings]
  );

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  };

  return (
    <BookingShell
      pageTitle="Customer Booking Dashboard"
      pageSubtitle="Track active service requests, upcoming appointments, and real-time updates."
      pageActions={
        <Button
          variant="primary"
          leftIcon={<CalendarPlus className="w-4 h-4" />}
          onClick={() => navigate('/bookings/new')}
        >
          Book a Service
        </Button>
      }
    >
      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader size="lg" showLabel label="Loading your booking dashboard..." />
        </div>
      ) : (
        <div className="space-y-6">
          {error && (
            <div className="p-4 rounded-nm-lg bg-danger-light border border-danger/20 text-sm text-danger flex items-center justify-between gap-3">
              <span>{error}</span>
              <Button size="sm" variant="outline" onClick={loadDashboard}>
                Retry
              </Button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <StatTile label="Total Bookings" value={summary.total} icon={Calendar} tone="primary" />
            <StatTile label="Pending" value={summary.pending} icon={Clock} tone="warning" />
            <StatTile label="Active" value={summary.active} icon={Clock} tone="primary" />
            <StatTile label="Completed" value={summary.completed} icon={CheckCircle2} tone="success" />
            <StatTile label="Cancelled" value={summary.cancelled} icon={XCircle} tone="danger" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-text-primary">Recent Bookings</h2>
                <Button variant="outline" size="sm" onClick={() => navigate('/bookings/list')}>
                  View All
                </Button>
              </div>

              {bookings.length === 0 ? (
                <Card>
                  <div className="text-center py-8 space-y-3">
                    <p className="text-sm text-text-secondary">
                      You have not placed any service bookings yet.
                    </p>
                    <Button variant="primary" onClick={() => navigate('/bookings/new')}>
                      Create Your First Booking
                    </Button>
                  </div>
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {bookings.slice(0, 4).map((booking) => (
                    <BookingCard
                      key={booking.bookingId}
                      booking={booking}
                      role="customer"
                      onViewDetails={(b) => navigate(`/bookings/${b.bookingId}`)}
                      onOpenChat={(b) => navigate(`/messages?bookingId=${b.bookingId}`)}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <Card
                title="Upcoming Scheduled"
                subtitle={`${upcomingScheduled.length} scheduled appointment(s)`}
              >
                {upcomingScheduled.length === 0 ? (
                  <p className="text-sm text-text-secondary">No upcoming scheduled services.</p>
                ) : (
                  <ul className="space-y-3">
                    {upcomingScheduled.slice(0, 3).map((b) => (
                      <li
                        key={b.bookingId}
                        className="p-3 rounded-nm bg-background border border-border flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-text-primary truncate">
                            {b.serviceName}
                          </p>
                          <p className="text-xs text-text-secondary">
                            {b.scheduledDate} at {b.scheduledTime}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/bookings/${b.bookingId}`)}
                        >
                          Track
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card
                title="Recent Notifications"
                headerAction={
                  <Button size="sm" variant="outline" onClick={() => navigate('/notifications')}>
                    All
                  </Button>
                }
              >
                {notifications.length === 0 ? (
                  <p className="text-sm text-text-secondary">You are all caught up.</p>
                ) : (
                  <div className="space-y-2.5">
                    {notifications.map((notif) => (
                      <NotificationItem
                        key={notif._id}
                        notification={notif}
                        onMarkRead={handleMarkRead}
                        onOpenBooking={(bid) => navigate(`/bookings/${bid}`)}
                      />
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      )}
    </BookingShell>
  );
}

export default BookingDashboard;
