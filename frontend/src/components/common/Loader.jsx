const SIZE_CLASSES = {
  sm: 'w-4 h-4 border-2',
  md: 'w-7 h-7 border-[3px]',
  lg: 'w-11 h-11 border-4',
};

const VARIANT_CLASSES = {
  primary: 'border-primary/25 border-t-primary',
  secondary: 'border-secondary/25 border-t-secondary',
  white: 'border-white/30 border-t-white',
};

/**
 * Reusable NearMate Loader animation component.
 * Supports inline, labeled, and full-screen loading states.
 */
function Loader({
  size = 'md',
  variant = 'primary',
  label = 'Loading...',
  showLabel = false,
  fullScreen = false,
  className = '',
}) {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;

  const spinner = (
    <span
      role="status"
      aria-live="polite"
      className={['inline-flex flex-col items-center justify-center gap-2.5', className]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        className={[
          'inline-block rounded-full animate-spin',
          sizeClass,
          variantClass,
        ].join(' ')}
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="text-sm font-medium text-text-secondary">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        {spinner}
      </div>
    );
  }

  return spinner;
}

export default Loader;
