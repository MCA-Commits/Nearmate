import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import BookingShell from '../components/BookingShell.jsx';
import NotificationItem from '../components/NotificationItem.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService.js';
import { useBookingSocket } from '../hooks/useBookingSocket.js';

function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await getNotifications();
      setNotifications(data?.notifications || []);
      setUnreadCount(data?.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useBookingSocket({
    onEvent: {
      'notification:new': (notif) => {
        setNotifications((prev) => [notif, ...prev]);
        setUnreadCount((prev) => prev + 1);
      },
    },
  });

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <BookingShell
      pageTitle="Notifications"
      pageSubtitle={`You have ${unreadCount} unread notification(s).`}
      pageActions={
        unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<CheckCheck className="w-4 h-4" />}
            onClick={handleMarkAll}
          >
            Mark All as Read
          </Button>
        )
      }
    >
      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader size="lg" showLabel label="Loading notifications..." />
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <p className="text-sm text-text-secondary text-center py-10">
            No notifications yet. Real-time booking and message alerts will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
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
    </BookingShell>
  );
}

export default Notifications;
