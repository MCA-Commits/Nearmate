import Card from '../../../../components/common/Card.jsx';

/**
 * Account overview statistics cards backed by real MongoDB counts.
 */
function DashboardStats({ stats }) {
  const items = [
    {
      label: 'Total Bookings',
      value: stats?.totalBookings ?? 0,
      accentClass: 'bg-primary-light text-primary',
    },
    {
      label: 'Upcoming & Active',
      value: stats?.upcomingBookings ?? 0,
      accentClass: 'bg-warning-light text-text-primary',
    },
    {
      label: 'Completed Bookings',
      value: stats?.completedBookings ?? 0,
      accentClass: 'bg-success-light text-success',
    },
    {
      label: 'Saved Addresses',
      value: stats?.savedAddresses ?? 0,
      accentClass: 'bg-primary-light text-primary',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {items.map((item) => (
        <Card key={item.label} hoverable padding="md">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary truncate">
                {item.label}
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-text-primary">
                {item.value}
              </p>
            </div>
            <span
              className={[
                'inline-flex items-center justify-center w-10 h-10 rounded-nm text-sm font-bold shrink-0',
                item.accentClass,
              ].join(' ')}
              aria-hidden="true"
            >
              {item.value}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default DashboardStats;
