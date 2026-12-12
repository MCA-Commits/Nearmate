import { useEffect, useId } from 'react';

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

/**
 * Reusable NearMate Modal dialog component.
 * Supports accessible dialog roles, Escape key closing, backdrop click closing, and custom footers.
 */
function Modal({
  isOpen,
  onClose,
  title,
  description = '',
  children,
  footer = null,
  size = 'md',
  closeOnBackdrop = true,
  className = '',
}) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="presentation"
    >
      <div
        className="fixed inset-0 bg-secondary/55 backdrop-blur-[2px]"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        className={[
          'relative z-10 w-full bg-surface border border-border rounded-nm-lg shadow-nm-modal',
          'flex flex-col max-h-[90vh]',
          sizeClass,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6 border-b border-border">
            <div className="min-w-0">
              {title && (
                <h2 id={titleId} className="text-lg font-semibold text-text-primary">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className="mt-1 text-sm text-text-secondary">
                  {description}
                </p>
              )}
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex items-center justify-center w-8 h-8 rounded-nm text-text-secondary hover:bg-background hover:text-text-primary nm-focus-ring shrink-0"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
                  <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>
        )}

        <div className="px-5 py-4 sm:px-6 overflow-y-auto text-sm text-text-primary">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 px-5 py-4 sm:px-6 bg-slate-50/70 border-t border-border rounded-b-nm-lg">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default Modal;
