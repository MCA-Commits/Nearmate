import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';

/**
 * Quick navigation actions for Customer Dashboard.
 */
function QuickActions({
  onDiscoverServices,
  onViewProfile,
  onEditProfile,
  onManageAddresses,
  onViewBookings,
  onAccountSettings,
}) {
  const actions = [
    ...(onDiscoverServices
      ? [
          {
            label: 'Discover Services',
            description: 'Find nearby providers, compare prices, and view map',
            variant: 'primary',
            onClick: onDiscoverServices,
          },
        ]
      : []),
    {
      label: 'View Profile',
      description: 'Inspect your personal and contact details',
      variant: 'outline',
      onClick: onViewProfile,
    },
    {
      label: 'Edit Profile',
      description: 'Update name, mobile, or profile photo',
      variant: 'outline',
      onClick: onEditProfile,
    },
    {
      label: 'Manage Addresses',
      description: 'Add, edit, or set a default address',
      variant: 'outline',
      onClick: onManageAddresses,
    },
    {
      label: 'Booking History',
      description: 'Track upcoming and past service bookings',
      variant: 'outline',
      onClick: onViewBookings,
    },
    {
      label: 'Account Settings',
      description: 'Review security and change your password',
      variant: 'outline',
      onClick: onAccountSettings,
    },
  ];

  return (
    <Card
      title="Quick Actions"
      subtitle="Jump directly to your customer account tools"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {actions.map((action) => (
          <div
            key={action.label}
            className="flex flex-col justify-between gap-3 p-3.5 rounded-nm border border-border bg-background"
          >
            <div>
              <h4 className="text-sm font-semibold text-text-primary">
                {action.label}
              </h4>
              <p className="text-xs text-text-secondary mt-0.5">
                {action.description}
              </p>
            </div>
            <Button
              type="button"
              variant={action.variant}
              size="sm"
              fullWidth
              onClick={action.onClick}
            >
              Open
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default QuickActions;
