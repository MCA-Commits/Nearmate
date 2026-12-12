const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

/**
 * Reusable NearMate Card container.
 * Provides consistent surface background, border, shadow, radius, and optional header/footer.
 */
function Card({
  title,
  subtitle = '',
  headerAction = null,
  footer = null,
  padding = 'md',
  hoverable = false,
  children,
  className = '',
  bodyClassName = '',
  ...rest
}) {
  const paddingClass = PADDING_CLASSES[padding] || PADDING_CLASSES.md;
  const hasHeader = Boolean(title || subtitle || headerAction);

  return (
    <section
      className={[
        'bg-surface border border-border rounded-nm-lg shadow-nm-card',
        hoverable ? 'hover:shadow-nm-card-hover transition-shadow duration-150' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {hasHeader && (
        <header className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6 border-b border-border">
          <div className="min-w-0">
            {title && (
              <h3 className="text-base sm:text-lg font-semibold text-text-primary truncate">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-sm text-text-secondary">{subtitle}</p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </header>
      )}

      <div className={[paddingClass, bodyClassName].filter(Boolean).join(' ')}>
        {children}
      </div>

      {footer && (
        <footer className="px-5 py-3.5 sm:px-6 bg-slate-50/70 border-t border-border rounded-b-nm-lg">
          {footer}
        </footer>
      )}
    </section>
  );
}

export default Card;
