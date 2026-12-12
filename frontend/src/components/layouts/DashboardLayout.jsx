import { useState } from 'react';
import Navbar from '../common/Navbar.jsx';
import Sidebar from '../common/Sidebar.jsx';

/**
 * Reusable NearMate Dashboard Layout.
 * Combines the responsive Navbar, collapsible Sidebar, and structured main content area.
 */
function DashboardLayout({
  navLinks = [],
  navbarRightContent = null,
  brandHref = '/',
  onBrandClick,
  sidebarItems = [],
  sidebarHeader = null,
  sidebarFooter = null,
  pageTitle = '',
  pageSubtitle = '',
  pageActions = null,
  children,
  className = '',
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const hasSidebar = sidebarItems.length > 0 || Boolean(sidebarHeader) || Boolean(sidebarFooter);

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">
      <Navbar
        links={navLinks}
        brandHref={brandHref}
        onBrandClick={onBrandClick}
        rightContent={navbarRightContent}
        onSidebarToggle={hasSidebar ? () => setSidebarOpen((prev) => !prev) : undefined}
        sidebarOpen={sidebarOpen}
      />

      <div className="flex flex-1 min-h-0">
        {hasSidebar && (
          <Sidebar
            items={sidebarItems}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            header={sidebarHeader}
            footer={sidebarFooter}
          />
        )}

        <main
          className={[
            'flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div className="max-w-7xl mx-auto">
            {(pageTitle || pageSubtitle || pageActions) && (
              <header className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="min-w-0">
                  {pageTitle && (
                    <h1 className="text-2xl font-bold text-text-primary truncate">
                      {pageTitle}
                    </h1>
                  )}
                  {pageSubtitle && (
                    <p className="mt-1 text-sm text-text-secondary">{pageSubtitle}</p>
                  )}
                </div>
                {pageActions && (
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {pageActions}
                  </div>
                )}
              </header>
            )}

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
