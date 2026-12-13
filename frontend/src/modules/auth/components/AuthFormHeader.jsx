/**
 * Form-level header and status banner for authentication pages.
 * Uses only centralized NearMate Tailwind theme tokens.
 */

const STATUS_STYLES = {
  error: 'bg-danger-light border-danger/30 text-danger',
  warning: 'bg-warning-light border-warning/40 text-text-primary',
  success: 'bg-success-light border-success/30 text-success',
  info: 'bg-primary-light border-primary/30 text-primary',
};

function AuthFormHeader({
  badge = '',
  status = null,
  className = '',
}) {
  if (!badge && !status?.message) {
    return null;
  }

  const statusStyle = status?.type ? STATUS_STYLES[status.type] || STATUS_STYLES.info : STATUS_STYLES.info;

  return (
    <div className={['space-y-3 mb-5', className].filter(Boolean).join(' ')}>
      {badge && (
        <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
          {badge}
        </div>
      )}

      {status?.message && (
        <div
          role={status.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={[
            'rounded-nm border px-3.5 py-2.5 text-sm leading-snug',
            statusStyle,
          ].join(' ')}
        >
          {status.title && (
            <p className="font-semibold mb-0.5">{status.title}</p>
          )}
          <p>{status.message}</p>
        </div>
      )}
    </div>
  );
}

export default AuthFormHeader;
