import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CalendarPlus,
  Clock,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Star,
} from 'lucide-react';
import DashboardLayout from '../../../components/layouts/DashboardLayout.jsx';
import { getActiveUser, getAuthToken, setDevUserRole } from '../services/apiClient.js';
import { getNotifications } from '../services/notificationService.js';
import { useBookingSocket } from '../hooks/useBookingSocket.js';

/**
 * Module 4 Shell wrapping the shared NearMate DashboardLayout.
 * Provides consistent Navbar, Sidebar, Notification bell badge, and Dev Role Switcher
 * (shown only when Module 1 JWT is not yet active).
 */
function BookingShell({ pageTitle, pageSubtitle, pageActions, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeUser, setActiveUser] = useState(() => getActiveUser());
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const hasJwtToken = Boolean(getAuthToken());

  const refreshUnreadCount = useCallback(async () => {
    try {
      const data = await getNotifications();
      setUnreadNotifications(data?.unreadCount || 0);
    } catch {
      // Backend might be offline during static preview
    }
  }, []);

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount, activeUser.id]);

  useBookingSocket({
    onEvent: {
      'notification:new': () => {
        setUnreadNotifications((prev) => prev + 1);
      },
    },
  });

  const isProvider = activeUser.role === 'provider';

  const handleRoleSwitch = (nextRole) => {
    const updated = setDevUserRole(nextRole);
    setActiveUser(updated);
    if (nextRole === 'provider') {
      navigate('/provider/bookings');
    } else {
      navigate('/bookings');
    }
  };

  const navLinks = [
    {
      id: 'customer-hub',
      label: 'Customer Bookings',
      href: '/bookings',
      active: !location.pathname.startsWith('/provider'),
      onClick: (e) => {
        e.preventDefault();
        navigate('/bookings');
      },
    },
    {
      id: 'provider-hub',
      label: 'Provider Desk',
      href: '/provider/bookings',
      active: location.pathname.startsWith('/provider'),
      onClick: (e) => {
        e.preventDefault();
        navigate('/provider/bookings');
      },
    },
    {
      id: 'messages-nav',
      label: 'Messages',
      href: '/messages',
      active: location.pathname.startsWith('/messages'),
      onClick: (e) => {
        e.preventDefault();
        navigate('/messages');
      },
    },
  ];

  const customerSidebarItems = [
    {
      id: 'dashboard',
      label: 'Booking Dashboard',
      href: '/bookings',
      icon: <LayoutDashboard className="w-4 h-4" />,
      active: location.pathname === '/bookings',
      onClick: (e) => {
        e.preventDefault();
        navigate('/bookings');
      },
    },
    {
      id: 'create',
      label: 'Book a Service',
      href: '/bookings/new',
      icon: <CalendarPlus className="w-4 h-4" />,
      active: location.pathname === '/bookings/new',
      onClick: (e) => {
        e.preventDefault();
        navigate('/bookings/new');
      },
    },
    {
      id: 'my-bookings',
      label: 'My Bookings',
      href: '/bookings/list',
      icon: <ListChecks className="w-4 h-4" />,
      active: location.pathname === '/bookings/list',
      onClick: (e) => {
        e.preventDefault();
        navigate('/bookings/list');
      },
    },
    {
      id: 'history',
      label: 'Booking History',
      href: '/bookings/history',
      icon: <Clock className="w-4 h-4" />,
      active: location.pathname === '/bookings/history',
      onClick: (e) => {
        e.preventDefault();
        navigate('/bookings/history');
      },
    },
    {
      id: 'provider-desk',
      label: 'Provider Bookings',
      href: '/provider/bookings',
      icon: <Briefcase className="w-4 h-4" />,
      active: location.pathname.startsWith('/provider'),
      onClick: (e) => {
        e.preventDefault();
        navigate('/provider/bookings');
      },
    },
    {
      id: 'messages',
      label: 'Messages',
      href: '/messages',
      icon: <MessageSquare className="w-4 h-4" />,
      active: location.pathname.startsWith('/messages'),
      onClick: (e) => {
        e.preventDefault();
        navigate('/messages');
      },
    },
    {
      id: 'notifications',
      label: 'Notifications',
      href: '/notifications',
      icon: <Bell className="w-4 h-4" />,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
      active: location.pathname === '/notifications',
      onClick: (e) => {
        e.preventDefault();
        navigate('/notifications');
      },
    },
    {
      id: 'reviews',
      label: 'Ratings & Reviews',
      href: '/reviews',
      icon: <Star className="w-4 h-4" />,
      active: location.pathname === '/reviews',
      onClick: (e) => {
        e.preventDefault();
        navigate('/reviews');
      },
    },
  ];

  const sidebarHeader = (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
        Module 4 Workspace
      </p>
      <div className="p-2.5 rounded-nm bg-background border border-border">
        <p className="text-xs font-semibold text-text-primary truncate">{activeUser.name}</p>
        <p className="text-[11px] text-text-secondary capitalize">Role: {activeUser.role}</p>
      </div>
      {!hasJwtToken && (
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => handleRoleSwitch('customer')}
            className={[
              'px-2 py-1 text-xs font-medium rounded-nm border transition-colors nm-focus-ring',
              !isProvider
                ? 'bg-primary text-white border-primary'
                : 'bg-surface text-text-secondary border-border hover:text-text-primary',
            ].join(' ')}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => handleRoleSwitch('provider')}
            className={[
              'px-2 py-1 text-xs font-medium rounded-nm border transition-colors nm-focus-ring',
              isProvider
                ? 'bg-primary text-white border-primary'
                : 'bg-surface text-text-secondary border-border hover:text-text-primary',
            ].join(' ')}
          >
            Provider
          </button>
        </div>
      )}
    </div>
  );

  const navbarRightContent = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => navigate('/notifications')}
        aria-label="Open notifications"
        className="relative inline-flex items-center justify-center w-9 h-9 rounded-nm border border-border bg-surface text-text-primary hover:bg-background nm-focus-ring"
      >
        <Bell className="w-4 h-4" />
        {unreadNotifications > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded-full bg-danger text-white text-[10px] font-bold">
            {unreadNotifications > 99 ? '99+' : unreadNotifications}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => navigate('/messages')}
        aria-label="Open messages"
        className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-nm border border-border bg-surface text-text-primary hover:bg-background nm-focus-ring"
      >
        <MessageSquare className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <DashboardLayout
      navLinks={navLinks}
      brandHref="/bookings"
      onBrandClick={(e) => {
        e.preventDefault();
        navigate('/bookings');
      }}
      navbarRightContent={navbarRightContent}
      sidebarItems={customerSidebarItems}
      sidebarHeader={sidebarHeader}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      pageActions={pageActions}
    >
      {children}
    </DashboardLayout>
  );
}

export default BookingShell;
