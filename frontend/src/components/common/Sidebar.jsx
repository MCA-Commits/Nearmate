import { useEffect } from 'react';

const DEFAULT_ICON = (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
  </svg>
);

/**
 * Reusable NearMate dashboard Sidebar.
 * Supports active state indicator, consistent icon spacing, and responsive drawer mode.
 */
function Sidebar({
  items = [],
  isOpen = false,
  onClose,
  header = null,
  footer = null,
  ariaLabel = 'Dashboard navigation',
  className = '',
}) {
  useEffect(() => {
    if (!isOpen || !onClose) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleItemClick = (item, event) => {
    if (item.onClick) {
      item.onClick(event, item);
    }
    if (onClose) {
      onClose();
    }
  };

  const navContent = (
    <div className="flex flex-col h-full bg-surface border-r border-border">
      {header && <div className="px-4 py-4 border-b border-border">{header}</div>}

      <nav aria-label={ariaLabel} className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map((item) => {
          const isActive = Boolean(item.active);
          return (
            <a
              key={item.id || item.label}
              href={item.href || '#'}
              onClick={(e) => handleItemClick(item, e)}
              aria-current={isActive ? 'page' : undefined}
              className={[
                'group relative flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-nm text-sm transition-colors duration-150 no-underline nm-focus-ring',
                isActive
                  ? 'bg-primary-light text-primary font-semibold'
                  : 'text-text-secondary font-medium hover:bg-background hover:text-text-primary',
              ].join(' ')}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-primary"
                />
              )}
              <span className="flex items-center gap-3 min-w-0">
                <span
                  className={[
                    'inline-flex shrink-0',
                    isActive ? 'text-primary' : 'text-text-secondary group-hover:text-text-primary',
                  ].join(' ')}
                  aria-hidden="true"
                >
                  {item.icon || DEFAULT_ICON}
                </span>
                <span className="truncate">{item.label}</span>
              </span>

              {item.badge !== undefined && item.badge !== null && (
                <span
                  className={[
                    'px-2 py-0.5 text-xs font-semibold rounded-full shrink-0',
                    isActive
                      ? 'bg-primary text-white'
                      : 'bg-background text-text-secondary',
                  ].join(' ')}
                >
                  {item.badge}
                </span>
              )}
            </a>
          );
        })}
      </nav>

      {footer && <div className="px-4 py-4 border-t border-border">{footer}</div>}
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className={['hidden lg:block w-64 shrink-0', className].filter(Boolean).join(' ')}>
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{navContent}</div>
      </aside>

      {/* Mobile/Tablet drawer sidebar */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex" role="presentation">
          <div
            className="fixed inset-0 bg-secondary/50 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full shadow-nm-modal">
            <div className="flex items-center justify-between px-4 py-3 bg-surface border-b border-border">
              <span className="text-sm font-semibold text-text-primary">Menu</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-8 h-8 rounded-nm text-text-secondary hover:bg-background hover:text-text-primary nm-focus-ring"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
                  <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="h-[calc(100%-3.25rem)]">{navContent}</div>
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
