import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';
import Loader from '../../../../components/common/Loader.jsx';
import DashboardWelcome from '../components/DashboardWelcome.jsx';
import DashboardStats from '../components/DashboardStats.jsx';
import RecentBookings from '../components/RecentBookings.jsx';
import QuickActions from '../components/QuickActions.jsx';
import ProfileInformation from '../components/ProfileInformation.jsx';
import BookingDetailsModal from '../components/BookingDetailsModal.jsx';
import customerDashboardService from '../../../../services/customerDashboardService.js';
import { getCustomerNavLinks, getCustomerSidebarItems } from '../utils/customerNav.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * NearMate Customer Dashboard & Overview Page (Module 1 - Prompt 11).
 * Route: /customer/dashboard
 */
function CustomerDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await customerDashboardService.getDashboardSummary();
      setDashboard(result);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load your customer dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  const navLinks = getCustomerNavLinks('dashboard', navigate);
  const sidebarItems = getCustomerSidebarItems('dashboard', navigate);

  return (
    <DashboardLayout
      navLinks={navLinks}
      sidebarItems={sidebarItems}
      brandHref="/customer/dashboard"
      onBrandClick={(event) => {
        event.preventDefault();
        navigate('/customer/dashboard');
      }}
      pageTitle="Customer Dashboard"
      pageSubtitle="Overview of your NearMate profile, saved addresses, and service bookings."
      pageActions={
        <Button
          variant="outline"
          size="md"
          onClick={loadDashboard}
          disabled={isLoading}
        >
          Refresh
        </Button>
      }
      navbarRightContent={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
            {dashboard?.profile?.email || user?.email || 'Customer'}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            loading={isSigningOut}
          >
            Sign Out
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <Card padding="lg">
          <div className="py-12 flex justify-center">
            <Loader size="lg" showLabel label="Loading your dashboard..." />
          </div>
        </Card>
      ) : loadError ? (
        <Card
          title="Unable to Load Dashboard"
          subtitle="We could not retrieve your dashboard overview from the server."
        >
          <div className="space-y-4">
            <p role="alert" className="text-sm text-danger font-medium">
              {loadError}
            </p>
            <Button variant="primary" size="sm" onClick={loadDashboard}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          <DashboardWelcome
            profile={dashboard?.profile}
            user={user}
            onViewProfile={() => navigate('/customer/profile')}
            onEditProfile={() => navigate('/customer/profile/edit')}
          />

          <DashboardStats stats={dashboard?.stats} />

          <QuickActions
            onDiscoverServices={() => navigate('/customer/discover')}
            onViewProfile={() => navigate('/customer/profile')}
            onEditProfile={() => navigate('/customer/profile/edit')}
            onManageAddresses={() => navigate('/customer/addresses')}
            onViewBookings={() => navigate('/customer/bookings')}
            onAccountSettings={() => navigate('/customer/settings')}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RecentBookings
                bookings={dashboard?.recentBookings || []}
                onViewBooking={(booking) => setSelectedBooking(booking)}
                onManageAddresses={() => navigate('/customer/addresses')}
              />
            </div>

            <div>
              <ProfileInformation profile={dashboard?.profile} />
            </div>
          </div>
        </div>
      )}

      <BookingDetailsModal
        booking={selectedBooking}
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
      />
    </DashboardLayout>
  );
}

export default CustomerDashboard;
