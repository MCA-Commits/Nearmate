import Card from '../../../../components/common/Card.jsx';
import { calculateProfileCompletion } from '../utils/profileValidation.js';

/**
 * Dynamic Profile Completion indicator with progress bar and field checklist.
 */
function ProfileCompletion({ profile }) {
  const { percentage, completedCount, totalCount, fields } =
    calculateProfileCompletion(profile);

  const barColorClass =
    percentage === 100
      ? 'bg-success'
      : percentage >= 50
        ? 'bg-primary'
        : 'bg-warning';

  return (
    <Card
      title="Profile Completion"
      subtitle={`${completedCount} of ${totalCount} profile details completed`}
      headerAction={
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-primary-light text-primary">
          {percentage}%
        </span>
      }
    >
      <div className="space-y-4">
        <div
          className="w-full h-2.5 rounded-full bg-border overflow-hidden"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Profile completion percentage"
        >
          <div
            className={['h-full rounded-full transition-all duration-300', barColorClass].join(' ')}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-sm">
          {fields.map((field) => (
            <li
              key={field.key}
              className={[
                'flex items-center gap-2 px-3 py-2 rounded-nm border',
                field.completed
                  ? 'bg-success-light/60 border-success/30 text-text-primary'
                  : 'bg-background border-border text-text-secondary',
              ].join(' ')}
            >
              <span
                className={[
                  'inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold shrink-0',
                  field.completed ? 'bg-success text-white' : 'bg-border text-text-secondary',
                ].join(' ')}
                aria-hidden="true"
              >
                {field.completed ? '✓' : '•'}
              </span>
              <span className="truncate font-medium">{field.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export default ProfileCompletion;
