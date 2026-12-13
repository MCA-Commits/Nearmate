import { Check, Clock, XCircle } from 'lucide-react';
import { TIMELINE_STEPS } from '../utils/bookingConstants.js';
import { formatDateTime } from '../utils/formatters.js';

function BookingTimeline({ booking }) {
  if (!booking) return null;

  const historyMap = new Map();
  (booking.statusHistory || []).forEach((entry) => {
    if (!historyMap.has(entry.status)) {
      historyMap.set(entry.status, entry);
    } else {
      historyMap.set(entry.status, entry);
    }
  });

  const isTerminated = booking.status === 'Rejected' || booking.status === 'Cancelled';
  const currentStepIndex = TIMELINE_STEPS.findIndex((s) => s.key === booking.status);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
        <div>
          <p className="text-xs font-medium text-text-secondary">Booking Reference ID</p>
          <p className="text-sm font-bold text-text-primary">{booking.bookingId}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-text-secondary">Last Updated</p>
          <p className="text-xs font-medium text-text-primary">{formatDateTime(booking.updatedAt)}</p>
        </div>
      </div>

      {isTerminated && (
        <div className="flex items-start gap-3 p-3.5 rounded-nm bg-danger-light border border-danger/20">
          <XCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-danger">Booking {booking.status}</p>
            <p className="text-xs text-text-primary mt-0.5">
              {booking.status === 'Rejected'
                ? booking.rejectionReason || 'Declined by provider.'
                : booking.cancellationReason || 'Booking was cancelled.'}
            </p>
          </div>
        </div>
      )}

      <ol className="relative space-y-4 pl-6 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
        {TIMELINE_STEPS.map((step, idx) => {
          const historyEntry = historyMap.get(step.key);
          const isCompleted =
            Boolean(historyEntry) || (!isTerminated && currentStepIndex >= idx && currentStepIndex !== -1);
          const isCurrent = booking.status === step.key;

          return (
            <li key={step.key} className="relative">
              <span
                className={[
                  'absolute -left-6 top-0.5 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors',
                  isCompleted
                    ? 'bg-primary border-primary text-white'
                    : isCurrent
                      ? 'bg-primary-light border-primary text-primary'
                      : 'bg-surface border-border text-text-secondary',
                ].join(' ')}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3 h-3" />}
              </span>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <div>
                  <p
                    className={[
                      'text-sm font-semibold',
                      isCompleted || isCurrent ? 'text-text-primary' : 'text-text-secondary',
                    ].join(' ')}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {historyEntry?.note || step.description}
                  </p>
                </div>
                {historyEntry?.timestamp && (
                  <span className="text-xs font-medium text-text-secondary shrink-0">
                    {formatDateTime(historyEntry.timestamp)}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default BookingTimeline;
