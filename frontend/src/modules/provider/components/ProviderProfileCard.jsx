import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import { PROVIDER_TYPES } from '../constants/providerConstants.js';
import {
  getFieldLabel,
  getToneBadgeClasses,
  getVerificationMeta,
} from '../utils/formatters.js';

function ProviderProfileCard({
  profile,
  onEditProfile,
  compact = false,
  className = '',
}) {
  if (!profile) {
    return (
      <Card
        title="Provider Profile"
        subtitle="Complete your profile to appear in NearMate discovery and start offering services."
        className={className}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm text-text-secondary">
            You have not set up a provider profile yet. Add your contact details, location, and
            business information to get started.
          </p>
          {onEditProfile && (
            <Button variant="primary" onClick={onEditProfile} className="shrink-0">
              Create Provider Profile
            </Button>
          )}
        </div>
      </Card>
    );
  }

  const isBusiness = profile.providerType === PROVIDER_TYPES.BUSINESS;
  const displayName =
    isBusiness && profile.businessName ? profile.businessName : profile.ownerName;
  const verificationStatus = profile.verification?.status || profile.verificationStatus;
  const verificationMeta = getVerificationMeta(verificationStatus);
  const completion = profile.profileCompletion || { percentage: 0, missingFields: [] };
  const initials = String(displayName || 'NM')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <Card
      title={displayName || 'Provider Profile'}
      subtitle={
        isBusiness
          ? `Business / Shop • Managed by ${profile.ownerName || 'Owner'}`
          : 'Individual Service Provider'
      }
      headerAction={
        onEditProfile ? (
          <Button size="sm" variant="outline" onClick={onEditProfile}>
            Edit Profile
          </Button>
        ) : null
      }
      className={className}
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          {profile.profileImage?.url ? (
            <img
              src={profile.profileImage.url}
              alt={`${displayName} profile`}
              className="w-16 h-16 rounded-nm-lg object-cover border border-border shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-nm-lg bg-primary-light text-primary font-bold text-lg flex items-center justify-center border border-primary/20 shrink-0">
              {initials || 'NM'}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-light text-primary">
                {isBusiness ? 'Business / Shop' : 'Individual Provider'}
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getToneBadgeClasses(
                  verificationMeta.tone
                )}`}
              >
                {verificationMeta.label}
              </span>
              {typeof profile.yearsOfExperience === 'number' && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-background text-text-secondary border border-border">
                  {profile.yearsOfExperience} yrs experience
                </span>
              )}
            </div>

            {profile.businessDescription && !compact && (
              <p className="text-sm text-text-secondary leading-relaxed">
                {profile.businessDescription}
              </p>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2 border-t border-border">
          <div>
            <dt className="text-xs font-medium text-text-secondary">Contact Number</dt>
            <dd className="text-text-primary font-medium mt-0.5">
              {profile.contactNumber || '--'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-text-secondary">WhatsApp Number</dt>
            <dd className="text-text-primary font-medium mt-0.5">
              {profile.whatsappNumber || 'Not provided'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-text-secondary">Email Address</dt>
            <dd className="text-text-primary font-medium mt-0.5 break-all">
              {profile.email || '--'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-text-secondary">Location</dt>
            <dd className="text-text-primary font-medium mt-0.5">
              {[profile.address, profile.city, profile.pinCode].filter(Boolean).join(', ') || '--'}
            </dd>
          </div>
        </dl>

        <div className="pt-2 border-t border-border space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-text-primary">Profile Completion</span>
            <span className="font-semibold text-primary">{completion.percentage || 0}%</span>
          </div>
          <div
            className="w-full h-2 rounded-full bg-background overflow-hidden border border-border"
            role="progressbar"
            aria-valuenow={completion.percentage || 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Provider profile completion percentage"
          >
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, completion.percentage || 0))}%` }}
            />
          </div>
          {Array.isArray(completion.missingFields) && completion.missingFields.length > 0 && (
            <p className="text-xs text-text-secondary">
              Missing:{' '}
              {completion.missingFields.slice(0, 4).map(getFieldLabel).join(', ')}
              {completion.missingFields.length > 4
                ? ` +${completion.missingFields.length - 4} more`
                : ''}
            </p>
          )}
        </div>

        {!compact && Array.isArray(profile.businessImages) && profile.businessImages.length > 0 && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs font-semibold text-text-primary mb-2">Business Photographs</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {profile.businessImages.map((img, idx) => (
                <img
                  key={`${img.url}-${idx}`}
                  src={img.url}
                  alt={img.caption || `Business photograph ${idx + 1}`}
                  className="w-full h-20 object-cover rounded-nm border border-border"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export default ProviderProfileCard;
