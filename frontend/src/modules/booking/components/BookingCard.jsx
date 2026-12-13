import { Calendar, MapPin, MessageSquare, ArrowRight } from 'lucide-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import { BookingStatus, BookingTypeBadge } from './BookingStatus.jsx';
import { formatCurrency, formatDateTime } from '../utils/formatters.js';

function BookingCard({
  booking,
  role = 'customer',
  onViewDetails,
  onOpenChat,
  actions = null,
}) {
  const counterpartLabel =
    role === 'provider'
      ? `Customer: ${booking.customerName || 'Customer'}`
      : booking.providerName
        ? `Provider: ${booking.providerName}`
        : booking.isEmergencyBroadcast
          ? 'Emergency Broadcast — Awaiting Provider'
          : 'Unassigned';

  return (
    <Card hoverable padding="md" className="flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-primary">{booking.bookingId}</span>
              <BookingTypeBadge bookingType={booking.bookingType} />
            </div>
            <h3 className="text-base font-semibold text-text-primary mt-1 truncate">
              {booking.serviceName}
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">{counterpartLabel}</p>
          </div>
          <BookingStatus status={booking.status} />
        </div>

        <p className="text-sm text-text-secondary line-clamp-2">
          {booking.problemDescription}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-text-secondary pt-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-primary" />
            <span className="truncate">{booking.serviceLocation?.address || 'Location provided'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-primary" />
            <span>
              {booking.scheduledDate
                ? `${booking.scheduledDate} ${booking.scheduledTime || ''}`.trim()
                : formatDateTime(booking.createdAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-text-primary">
          {booking.servicePrice > 0 ? `Est. ${formatCurrency(booking.servicePrice)}` : 'Price on inspection'}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {onOpenChat && booking.providerId && (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
              onClick={() => onOpenChat(booking)}
            >
              Chat
            </Button>
          )}
          {onViewDetails && (
            <Button
              size="sm"
              variant="primary"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={() => onViewDetails(booking)}
            >
              Details
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export default BookingCard;
