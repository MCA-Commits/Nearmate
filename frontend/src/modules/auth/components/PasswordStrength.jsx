import { getPasswordStrength } from '../utils/validation.js';

/**
 * Visual password strength meter and criteria checklist.
 */
function PasswordStrength({ password = '' }) {
  if (!password) {
    return null;
  }

  const { score, label, textClass, barClass, checks } = getPasswordStrength(password);

  const criteria = [
    { key: 'minLength', label: 'At least 8 characters', met: checks.minLength },
    { key: 'hasUpperAndLower', label: 'Upper & lowercase letters', met: checks.hasUpperAndLower },
    { key: 'hasNumber', label: 'At least one number', met: checks.hasNumber },
    { key: 'hasSpecial', label: 'At least one special character', met: checks.hasSpecial },
  ];

  return (
    <div className="mt-2 space-y-2" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <div className="grid grid-cols-4 gap-1.5 flex-1" aria-hidden="true">
          {[1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={[
                'h-1.5 rounded-full transition-colors duration-150',
                level <= score ? barClass : 'bg-border',
              ].join(' ')}
            />
          ))}
        </div>
        <span className={['text-xs font-semibold shrink-0', textClass].join(' ')}>
          {label}
        </span>
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
        {criteria.map((item) => (
          <li
            key={item.key}
            className={[
              'flex items-center gap-1.5',
              item.met ? 'text-success' : 'text-text-secondary',
            ].join(' ')}
          >
            <span aria-hidden="true">{item.met ? '✓' : '•'}</span>
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordStrength;
