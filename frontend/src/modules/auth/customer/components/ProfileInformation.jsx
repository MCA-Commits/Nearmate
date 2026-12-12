import Card from '../../../../components/common/Card.jsx';
import { calculateProfileCompletion } from '../utils/profileValidation.js';

/**
 * Displays customer personal details and profile completion summary.
 */
function ProfileInformation({ profile }) {
  const { percentage } = calculateProfileCompletion(profile);

  const items = [
    { label: 'Full Name', value: profile?.fullName || 'Not provided' },
    { label: 'Email Address', value: profile?.email || 'Not provided' },
    { label: 'Mobile Number', value: profile?.mobile || 'Not provided' },
    ...(profile?.createdAt
      ? [{ label: 'Account Created', value: profile.createdAt }]
      : []),
    { label: 'Profile Completion', value: `${percentage}%` },
  ];

  return (
    <Card
      id="account-information"
      title="Personal Information"
      subtitle="Basic account identity and profile completion status"
    >
      <dl className="divide-y divide-border">
        {items.map((item) => (
          <div
            key={item.label}
            className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
          >
            <dt className="text-sm font-medium text-text-secondary">{item.label}</dt>
            <dd className="text-sm font-semibold text-text-primary break-all sm:text-right">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export default ProfileInformation;
