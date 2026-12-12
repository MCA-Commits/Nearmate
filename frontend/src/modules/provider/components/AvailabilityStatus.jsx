import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import { AVAILABILITY_STATUS_OPTIONS } from '../constants/providerConstants.js';
import {
  formatTimestamp,
  getAvailabilityMeta,
  getToneBadgeClasses,
} from '../utils/formatters.js';

function AvailabilityStatus({
  availability,
  onSelectStatus,
  updating = false,
  onManageSchedule,
  className = '',
}) {
  const currentStatus = availability?.status || 'offline';
  const meta = getAvailabilityMeta(currentStatus);

  return (
    <Card
      title="Real-Time Availability"
      subtitle="Keep your live status accurate so nearby customers know when you can respond."
      headerAction={
        onManageSchedule ? (
          <Button size="sm" variant="outline" onClick={onManageSchedule}>
            Configure Schedule
          </Button>
        ) : null
      }
      className={className}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-nm bg-background border border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-text-secondary">Current Status:</span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getToneBadgeClasses(
                  meta.tone
                )}`}
              >
                {meta.label}
              </span>
            </div>
            <p className="text-xs text-text-secondary">
              Last updated: {formatTimestamp(availability?.lastStatusUpdatedAt)}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-text-secondary block">Coverage Radius</span>
            <span className="text-sm font-semibold text-text-primary">
              {availability?.coverageRadiusKm ?? 5} km
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {AVAILABILITY_STATUS_OPTIONS.map((option) => {
            const isSelected = currentStatus === option.value;
            return (
              <button
                key={option.value}
                type="button"
                disabled={updating || !onSelectStatus}
                onClick={() => onSelectStatus && onSelectStatus(option.value)}
                aria-pressed={isSelected}
                className={[
                  'text-left p-3 rounded-nm border transition-all duration-150 nm-focus-ring',
                  'disabled:opacity-60 disabled:cursor-not-allowed',
                  isSelected
                    ? 'border-primary bg-primary-light shadow-sm'
                    : 'border-border bg-surface hover:bg-background',
                ].join(' ')}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      isSelected ? 'text-primary' : 'text-text-primary'
                    }`}
                  >
                    {option.label}
                  </span>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-1 text-xs text-text-secondary leading-snug">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>

        {availability?.temporaryUnavailability?.isEnabled && (
          <div className="rounded-nm border border-warning/35 bg-warning-light px-3.5 py-2.5 text-xs text-text-primary">
            <span className="font-semibold">Temporary Unavailability Active:</span>{' '}
            {availability.temporaryUnavailability.reason || 'Scheduled pause'}
          </div>
        )}
      </div>
    </Card>
  );
}

export default AvailabilityStatus;
