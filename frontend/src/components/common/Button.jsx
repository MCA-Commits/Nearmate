import Loader from './Loader.jsx';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-white border border-transparent hover:bg-primary-hover active:bg-primary-hover shadow-sm',
  secondary:
    'bg-secondary text-white border border-transparent hover:bg-secondary-hover active:bg-secondary-hover shadow-sm',
  outline:
    'bg-surface text-text-primary border border-border hover:bg-background hover:border-slate-300 active:bg-slate-100',
  danger:
    'bg-danger text-white border border-transparent hover:bg-danger-hover active:bg-danger-hover shadow-sm',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-base gap-2',
};

const LOADER_VARIANT_BY_BUTTON = {
  primary: 'white',
  secondary: 'white',
  danger: 'white',
  outline: 'primary',
};

/**
 * Reusable NearMate Button component.
 * Supports primary, secondary, outline, and danger variants with loading and disabled states.
 */
function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  onClick,
  ...rest
}) {
  const isDisabled = disabled || loading;
  const variantClasses = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClasses = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const loaderVariant = LOADER_VARIANT_BY_BUTTON[variant] || 'white';

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      onClick={onClick}
      className={[
        'inline-flex items-center justify-center font-medium rounded-nm transition-colors duration-150',
        'nm-focus-ring select-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses,
        sizeClasses,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? (
        <Loader size="sm" variant={loaderVariant} label="Loading" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0" aria-hidden="true">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
}

export default Button;
