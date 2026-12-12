import { useState } from 'react';
import theme from '../../styles/theme.js';

/**
 * Shared NearMate brand logo mark and wordmark.
 * Reused across Navbar and AuthLayout for consistent branding.
 */
export function NearMateLogo({ showTagline = false, size = 'md' }) {
  const iconDimensions = size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const titleSize = size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={[
          iconDimensions,
          'inline-flex items-center justify-center rounded-nm bg-primary text-white shadow-sm shrink-0',
        ].join(' ')}
        aria-hidden="true"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path
            d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="11" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className={[titleSize, 'font-bold tracking-tight text-secondary'].join(' ')}>
          {theme.brand.name}
        </span>
        {showTagline && (
          <span className="text-xs font-medium text-text-secondary">
            {theme.brand.tagline}
          </span>
        )}
      </span>
    </span>
  );
}

/**
 * Reusable NearMate Navbar component.
 * Displays NearMate branding, navigation links, optional right slot, and responsive mobile drawer.
 */
function Navbar({
  links = [],
  brandHref = '/',
  onBrandClick,
  showTagline = false,
  rightContent = null,
  onSidebarToggle,
  sidebarOpen = false,
  className = '',
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (item, event) => {
    if (item.onClick) {
      item.onClick(event, item);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={[
        'sticky top-0 z-30 w-full bg-surface border-b border-border',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {onSidebarToggle && (
            <button
              type="button"
              onClick={onSidebarToggle}
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              aria-expanded={sidebarOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-nm text-text-primary hover:bg-background nm-focus-ring"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
                <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
                <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
              </svg>
            </button>
          )}

          <a
            href={brandHref}
            onClick={onBrandClick}
            className="inline-flex items-center rounded-nm nm-focus-ring no-underline"
          >
            <NearMateLogo showTagline={showTagline} />
          </a>
        </div>

        {links.length > 0 && (
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {links.map((item) => {
              const isActive = Boolean(item.active);
              return (
                <a
                  key={item.id || item.label}
                  href={item.href || '#'}
                  onClick={(e) => handleLinkClick(item, e)}
                  aria-current={isActive ? 'page' : undefined}
                  className={[
                    'px-3.5 py-2 rounded-nm text-sm font-medium transition-colors duration-150 no-underline nm-focus-ring',
                    isActive
                      ? 'bg-primary-light text-primary font-semibold'
                      : 'text-text-secondary hover:text-text-primary hover:bg-background',
                  ].join(' ')}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          {rightContent && <div className="flex items-center gap-2">{rightContent}</div>}

          {links.length > 0 && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="nearmate-mobile-nav"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-nm text-text-primary hover:bg-background nm-focus-ring"
            >
              {mobileMenuOpen ? (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
                  <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
                </svg>
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
                  <circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {links.length > 0 && mobileMenuOpen && (
        <nav
          id="nearmate-mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-border bg-surface px-4 py-3 space-y-1"
        >
          {links.map((item) => {
            const isActive = Boolean(item.active);
            return (
              <a
                key={item.id || item.label}
                href={item.href || '#'}
                onClick={(e) => handleLinkClick(item, e)}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'block px-3.5 py-2.5 rounded-nm text-sm font-medium no-underline transition-colors nm-focus-ring',
                  isActive
                    ? 'bg-primary-light text-primary font-semibold'
                    : 'text-text-secondary hover:text-text-primary hover:bg-background',
                ].join(' ')}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}

export default Navbar;
