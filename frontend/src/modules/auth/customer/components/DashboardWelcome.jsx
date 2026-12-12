import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';

/**
 * Personalized welcome banner for the Customer Dashboard.
 */
function DashboardWelcome({ profile, user, onViewProfile, onEditProfile }) {
  const displayName =
    profile?.firstName ||
    profile?.fullName ||
    user?.firstName ||
    'Customer';

  return (
    <Card padding="lg">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-light text-primary">
            Customer Account
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary truncate">
            Welcome back, {displayName}!
          </h2>
          <p className="text-sm text-text-secondary">
            Manage your profile, saved addresses, and local service bookings from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="outline" size="sm" onClick={onViewProfile}>
            View Profile
          </Button>
          <Button variant="primary" size="sm" onClick={onEditProfile}>
            Edit Profile
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default DashboardWelcome;
