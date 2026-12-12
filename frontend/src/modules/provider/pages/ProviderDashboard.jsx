import { useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import ProviderProfileCard from '../components/ProviderProfileCard.jsx';
import AvailabilityStatus from '../components/AvailabilityStatus.jsx';
import { PROVIDER_PAGES, PROVIDER_TYPES } from '../constants/providerConstants.js';
import {
  formatTime12h,
  formatWorkingDaysSummary,
  getAvailabilityMeta,
  getToneBadgeClasses,
  getVerificationMeta,
} from '../utils/formatters.js';

function ProviderDashboard({
  profile,
  hasProfile = true,
  services = [],
  availability,
  verification,
  loading = false,
  error = '',
  onNavigate,
  onQuickAvailabilityChange,
  onRetry,
}) {
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader size="lg" showLabel label="Loading provider dashboard..." />
      </div>
    );
  }

  const totalServices = services.length;
  const activeServices = services.filter((item) => item.isActive).length;
  const verificationStatus =
    verification?.status || profile?.verification?.status || 'not_submitted';
  const verificationMeta = getVerificationMeta(verificationStatus);
  const availabilityMeta = getAvailabilityMeta(availability?.status);
  const completionPct = profile?.profileCompletion?.percentage ?? 0;

  const displayName =
    profile?.providerType === PROVIDER_TYPES.BUSINESS && profile?.businessName
      ? profile.businessName
      : profile?.ownerName || 'Service Provider';

  const handleStatusSelect = async (nextStatus) => {
    if (!onQuickAvailabilityChange) return;
    setStatusUpdating(true);
    setStatusError('');
    setStatusMessage('');
    try {
      await onQuickAvailabilityChange(nextStatus);
      setStatusMessage('Availability status updated.');
    } catch (err) {
      setStatusError(err?.message || 'Unable to update availability status.');
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
            {onRetry && (
              <Button size="sm" variant="outline" onClick={onRetry}>
                Retry
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Welcome Banner & Quick Actions */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Provider Workspace
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary">
              Welcome back, {displayName}
            </h2>
            <p className="text-sm text-text-secondary">
              {hasProfile
                ? 'Manage your services, live availability, working schedule, and verification status.'
                : 'Create your NearMate provider profile to publish services and appear to nearby customers.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {onNavigate && (
              <>
                <Button
                  variant="primary"
                  onClick={() =>
                    onNavigate(hasProfile ? PROVIDER_PAGES.ADD_SERVICE : PROVIDER_PAGES.PROFILE)
                  }
                >
                  {hasProfile ? 'Add New Service' : 'Create Profile'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onNavigate(PROVIDER_PAGES.PROFILE)}
                >
                  {hasProfile ? 'Edit Profile' : 'Setup Profile'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onNavigate(PROVIDER_PAGES.AVAILABILITY)}
                >
                  Availability
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onNavigate(PROVIDER_PAGES.VERIFICATION)}
                >
                  Verification
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card padding="sm" hoverable>
          <p className="text-xs font-medium text-text-secondary">Verification Status</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getToneBadgeClasses(
                verificationMeta.tone
              )}`}
            >
              {verificationMeta.label}
            </span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(PROVIDER_PAGES.VERIFICATION)}
                className="text-xs font-semibold text-primary hover:underline nm-focus-ring rounded"
              >
                Manage
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-text-secondary">{verificationMeta.summary}</p>
        </Card>

        <Card padding="sm" hoverable>
          <p className="text-xs font-medium text-text-secondary">Services Overview</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text-primary">{activeServices}</span>
            <span className="text-xs text-text-secondary">
              active of {totalServices} total
            </span>
          </div>
          <div className="mt-2">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(PROVIDER_PAGES.SERVICES)}
                className="text-xs font-semibold text-primary hover:underline nm-focus-ring rounded"
              >
                View My Services
              </button>
            )}
          </div>
        </Card>

        <Card padding="sm" hoverable>
          <p className="text-xs font-medium text-text-secondary">Current Availability</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getToneBadgeClasses(
                availabilityMeta.tone
              )}`}
            >
              {availabilityMeta.label}
            </span>
            <span className="text-xs font-semibold text-text-primary">
              {availability?.coverageRadiusKm ?? 5} km radius
            </span>
          </div>
          <p className="mt-2 text-xs text-text-secondary">
            Hours:{' '}
            {availability
              ? `${formatTime12h(availability.openingTime)} – ${formatTime12h(
                  availability.closingTime
                )}`
              : 'Not configured'}
          </p>
        </Card>

        <Card padding="sm" hoverable>
          <p className="text-xs font-medium text-text-secondary">Profile Completion</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-primary">{completionPct}%</span>
            <span className="text-xs text-text-secondary">
              {completionPct === 100 ? 'Complete' : 'Action needed'}
            </span>
          </div>
          <div className="mt-2 w-full h-2 rounded-full bg-background border border-border overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, completionPct))}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Availability Control + Working Hours Summary */}
      {hasProfile && (
        <div className="space-y-3">
          {statusMessage && (
            <p role="status" className="text-xs font-medium text-success">
              {statusMessage}
            </p>
          )}
          {statusError && (
            <p role="alert" className="text-xs font-medium text-danger">
              {statusError}
            </p>
          )}
          <AvailabilityStatus
            availability={availability}
            updating={statusUpdating}
            onSelectStatus={handleStatusSelect}
            onManageSchedule={
              onNavigate ? () => onNavigate(PROVIDER_PAGES.AVAILABILITY) : undefined
            }
          />
        </div>
      )}

      {/* Profile Summary & Working Hours Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProviderProfileCard
            profile={profile}
            compact
            onEditProfile={
              onNavigate ? () => onNavigate(PROVIDER_PAGES.PROFILE) : undefined
            }
          />
        </div>

        <Card
          title="Working Hours Summary"
          subtitle="Weekly schedule & quick actions"
          headerAction={
            onNavigate ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onNavigate(PROVIDER_PAGES.AVAILABILITY)}
              >
                Edit
              </Button>
            ) : null
          }
        >
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs font-medium text-text-secondary">Working Days</p>
              <p className="mt-1 font-medium text-text-primary">
                {formatWorkingDaysSummary(availability?.workingDays)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-text-secondary">Standard Hours</p>
              <p className="mt-1 font-medium text-text-primary">
                {availability
                  ? `${formatTime12h(availability.openingTime)} – ${formatTime12h(
                      availability.closingTime
                    )}`
                  : '09:00 AM – 06:00 PM (default)'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-text-secondary">Service Coverage Radius</p>
              <p className="mt-1 font-medium text-text-primary">
                {availability?.coverageRadiusKm ?? 5} km
              </p>
            </div>

            {onNavigate && (
              <div className="pt-3 border-t border-border space-y-2">
                <Button
                  fullWidth
                  variant="primary"
                  onClick={() => onNavigate(PROVIDER_PAGES.ADD_SERVICE)}
                >
                  Add Service
                </Button>
                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => onNavigate(PROVIDER_PAGES.SERVICES)}
                >
                  Manage All Services ({totalServices})
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default ProviderDashboard;
