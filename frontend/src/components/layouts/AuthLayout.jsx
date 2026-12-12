import { NearMateLogo } from '../common/Navbar.jsx';
import theme from '../../styles/theme.js';

/**
 * Reusable NearMate Authentication Layout.
 * Shared across Login, Registration, Forgot Password, and Password Reset pages.
 */
function AuthLayout({
  title,
  subtitle = '',
  footer = null,
  maxWidth = 'max-w-md',
  children,
}) {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className={['w-full', maxWidth].join(' ')}>
          <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
            <NearMateLogo showTagline size="lg" />
          </div>

          <main className="bg-surface border border-border rounded-nm-lg shadow-nm-card p-6 sm:p-8">
            {(title || subtitle) && (
              <header className="mb-6">
                {title && (
                  <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="mt-1.5 text-sm text-text-secondary">{subtitle}</p>
                )}
              </header>
            )}

            {children}
          </main>

          {footer && (
            <div className="mt-6 text-center text-sm text-text-secondary">
              {footer}
            </div>
          )}
        </div>
      </div>

      <footer className="mt-8 text-center text-xs text-text-secondary">
        &copy; {new Date().getFullYear()} {theme.brand.name}. {theme.brand.tagline}
      </footer>
    </div>
  );
}

export default AuthLayout;
