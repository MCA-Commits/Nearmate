import Card from '../../../../components/common/Card.jsx';

/**
 * Displays primary and alternate contact details for the customer.
 */
function ContactInformation({ profile }) {
  return (
    <Card
      title="Contact Information"
      subtitle="Primary and alternate contact details for service coordination"
    >
      <dl className="divide-y divide-border">
        <div className="py-3 first:pt-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <dt className="flex items-center gap-2 text-sm font-medium text-text-secondary">
            <span>Primary Email</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-light text-primary">
              Primary
            </span>
          </dt>
          <dd className="text-sm font-semibold text-text-primary break-all sm:text-right">
            {profile?.email || 'Not provided'}
          </dd>
        </div>

        <div className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <dt className="flex items-center gap-2 text-sm font-medium text-text-secondary">
            <span>Primary Mobile Number</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-light text-primary">
              Primary
            </span>
          </dt>
          <dd className="text-sm font-semibold text-text-primary sm:text-right">
            {profile?.mobile || 'Not provided'}
          </dd>
        </div>

        <div className="py-3 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <dt className="text-sm font-medium text-text-secondary">
            Alternate Contact Number
          </dt>
          <dd
            className={[
              'text-sm sm:text-right',
              profile?.alternateMobile
                ? 'font-semibold text-text-primary'
                : 'text-text-secondary',
            ].join(' ')}
          >
            {profile?.alternateMobile || 'Not provided'}
          </dd>
        </div>
      </dl>
    </Card>
  );
}

export default ContactInformation;
