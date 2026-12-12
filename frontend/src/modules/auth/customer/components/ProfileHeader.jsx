import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Customer Profile Header card displaying photo, identity, role badge, and quick actions.
 */
function ProfileHeader({
  profile,
  onEditProfile,
  onChangePhoto,
  onViewAccountInfo,
}) {
  const initials = getInitials(profile?.fullName);

  return (
    <Card padding="lg">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-border bg-primary-light flex items-center justify-center shrink-0">
            {profile?.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={`${profile.fullName || 'Customer'} profile`}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xl sm:text-2xl font-bold text-primary select-none">
                {initials}
              </span>
            )}
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-text-primary truncate">
                {profile?.fullName || 'Customer'}
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-light text-primary">
                {profile?.role || 'Customer'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-4 text-sm text-text-secondary">
              <span className="inline-flex items-center gap-1.5 truncate">
                <svg className="w-4 h-4 shrink-0 text-text-secondary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <span className="truncate">{profile?.email || 'Not provided'}</span>
              </span>

              <span className="inline-flex items-center gap-1.5">
                <svg className="w-4 h-4 shrink-0 text-text-secondary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>{profile?.mobile || 'Not provided'}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onChangePhoto && (
            <Button variant="outline" size="sm" onClick={onChangePhoto}>
              Change Profile Photo
            </Button>
          )}
          {onViewAccountInfo && (
            <Button variant="outline" size="sm" onClick={onViewAccountInfo}>
              View Account Info
            </Button>
          )}
          {onEditProfile && (
            <Button variant="primary" size="sm" onClick={onEditProfile}>
              Edit Profile
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export default ProfileHeader;
