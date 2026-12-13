import Card from '../../../components/common/Card.jsx';

function StatCard({ label, value, hint, tone = 'primary' }) {
  const tones = {
    primary: 'bg-primary-light text-primary',
    success: 'bg-success-light text-success',
    warning: 'bg-warning-light text-warning',
    danger: 'bg-danger-light text-danger',
    secondary: 'bg-background text-secondary',
  };

  return (
    <Card padding="md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-text-secondary">{label}</p>
          <p className="mt-1 text-2xl font-bold text-text-primary">{value}</p>
          {hint && <p className="mt-1 text-xs text-text-secondary">{hint}</p>}
        </div>
        <span
          className={`inline-flex w-10 h-10 items-center justify-center rounded-nm ${tones[tone] || tones.primary}`}
        >
          <span className="text-lg font-semibold">
            {String(label).charAt(0)}
          </span>
        </span>
      </div>
    </Card>
  );
}

export default StatCard;
