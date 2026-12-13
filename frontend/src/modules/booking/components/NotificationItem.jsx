import { AlertTriangle, Bell, CheckCircle2, MessageSquare, XCircle } from 'lucide-react';
import { formatDateTime } from '../utils/formatters.js';

function getNotificationIcon(type) {
  switch (type) {
    case 'emergency_broadcast':
    case 'emergency_request_accepted':
      return <AlertTriangle className="w-4 h-4 text-danger" />;
    case 'booking_rejected':
    case 'booking_cancelled':
      return <XCircle className="w-4 h-4 text-danger" />;
    case 'booking_accepted':
    case 'booking_confirmed':
    case 'service_completed':
      return <CheckCircle2 className="w-4 h-4 text-success" />;
    case 'new_chat_message':
      return <MessageSquare className="w-4 h-4 text-primary" />;
    default:
      return <Bell className="w-4 h-4 text-primary" />;
  }
}

function NotificationItem({ notification, onMarkRead, onOpenBooking }) {
  return (
    <div
      className={[
        'p-4 rounded-nm-lg border transition-colors flex items-start justify-between gap-3',
        notification.isRead
          ? 'bg-surface border-border'
          : 'bg-primary-light/40 border-primary/30',
      ].join(' ')}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-nm bg-surface border border-border flex items-center justify-center shrink-0">
          {getNotificationIcon(notification.type)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-text-primary truncate">
              {notification.title}
            </h4>
            {!notification.isRead && (
              <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-label="Unread" />
            )}
          </div>
          <p className="text-sm text-text-secondary mt-0.5">{notification.message}</p>
          <p className="text-xs text-text-secondary mt-1">
            {formatDateTime(notification.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {notification.bookingId && onOpenBooking && (
          <button
            type="button"
            onClick={() => onOpenBooking(notification.bookingId)}
            className="text-xs font-semibold text-primary hover:underline nm-focus-ring rounded px-1.5 py-1"
          >
            View
          </button>
        )}
        {!notification.isRead && onMarkRead && (
          <button
            type="button"
            onClick={() => onMarkRead(notification._id)}
            className="text-xs font-medium text-text-secondary hover:text-text-primary border border-border rounded-nm px-2.5 py-1 bg-surface nm-focus-ring"
          >
            Mark read
          </button>
        )}
      </div>
    </div>
  );
}

export default NotificationItem;
