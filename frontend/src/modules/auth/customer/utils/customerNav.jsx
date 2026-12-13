/**
 * Builds shared Navbar and Sidebar navigation items for Customer Profile pages
 * using DashboardLayout.
 */
export function getCustomerNavLinks(activeId, navigate) {
  return [
    {
      id: 'dashboard',
      label: 'Dashboard',
      href: '/customer/dashboard',
      active: activeId === 'dashboard',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/dashboard');
      },
    },
    {
      id: 'discover',
      label: 'Discover Services',
      href: '/customer/discover',
      active: activeId === 'discover',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/discover');
      },
    },
    {
      id: 'profile',
      label: 'My Profile',
      href: '/customer/profile',
      active: activeId === 'profile',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/profile');
      },
    },
    {
      id: 'edit-profile',
      label: 'Edit Profile',
      href: '/customer/profile/edit',
      active: activeId === 'edit-profile',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/profile/edit');
      },
    },
    {
      id: 'addresses',
      label: 'My Addresses',
      href: '/customer/addresses',
      active: activeId === 'addresses',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/addresses');
      },
    },
    {
      id: 'bookings',
      label: 'Booking History',
      href: '/customer/bookings',
      active: activeId === 'bookings',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/bookings');
      },
    },
    {
      id: 'settings',
      label: 'Account Settings',
      href: '/customer/settings',
      active: activeId === 'settings' || activeId === 'change-password',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/settings');
      },
    },
  ];
}

export function getCustomerSidebarItems(activeId, navigate) {
  return [
    {
      id: 'dashboard',
      label: 'Dashboard',
      href: '/customer/dashboard',
      active: activeId === 'dashboard',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/dashboard');
      },
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
      ),
    },
    {
      id: 'discover',
      label: 'Discover Services',
      href: '/customer/discover',
      active: activeId === 'discover',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/discover');
      },
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      id: 'profile',
      label: 'My Profile',
      href: '/customer/profile',
      active: activeId === 'profile',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/profile');
      },
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
    {
      id: 'edit-profile',
      label: 'Edit Profile',
      href: '/customer/profile/edit',
      active: activeId === 'edit-profile',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/profile/edit');
      },
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 20h9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: 'account-settings',
      label: 'Account Settings',
      href: '/customer/settings',
      active: activeId === 'settings' || activeId === 'change-password',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/settings');
      },
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: 'my-addresses',
      label: 'My Addresses',
      href: '/customer/addresses',
      active: activeId === 'addresses',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/addresses');
      },
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      ),
    },
    {
      id: 'booking-history',
      label: 'Booking History',
      href: '/customer/bookings',
      active: activeId === 'bookings',
      onClick: (event) => {
        event.preventDefault();
        navigate('/customer/bookings');
      },
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
  ];
}
