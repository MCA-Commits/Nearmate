const STYLES = {
  active: 'bg-success-light text-success',
  blocked: 'bg-danger-light text-danger',
  not_submitted: 'bg-background text-text-secondary',
  pending: 'bg-warning-light text-warning',
  approved: 'bg-success-light text-success',
  rejected: 'bg-danger-light text-danger',
  suspended: 'bg-danger-light text-danger',
  completed: 'bg-success-light text-success',
  cancelled: 'bg-danger-light text-danger',
  accepted: 'bg-primary-light text-primary',
  confirmed: 'bg-primary-light text-primary',
  on_the_way: 'bg-primary-light text-primary',
  in_progress: 'bg-warning-light text-warning',
  open: 'bg-warning-light text-warning',
  investigating: 'bg-primary-light text-primary',
  resolved: 'bg-success-light text-success',
  customer: 'bg-primary-light text-primary',
  provider: 'bg-secondary/10 text-secondary',
  admin: 'bg-secondary text-white',
  emergency: 'bg-danger-light text-danger',
};

function StatusBadge({ value, children }) {
  const key = String(value || '')
    .toLowerCase()
    .replace(/\s+/g, '_');
  const style = STYLES[key] || 'bg-background text-text-secondary';
  const label = children || String(value || '').replaceAll('_', ' ');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${style}`}
    >
      {label}
    </span>
  );
}

export default StatusBadge;
