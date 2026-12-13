import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';
import Loader from '../../../../components/common/Loader.jsx';
import AccountSecurity from '../components/AccountSecurity.jsx';
import customerProfileService from '../services/customerProfileService.js';
import { getCustomerNavLinks, getCustomerSidebarItems } from '../utils/customerNav.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * NearMate Customer Account Settings Page (Module 1 - Prompt 09).
 * Route: /customer/settings
 */
function AccountSettings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const loadAccountInfo = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await customerProfileService.getProfile();
      setProfile(result.profile);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load account settings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccountInfo();
  }, [loadAccountInfo]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleFutureFeatureClick = (featureName) => {
    setNotice({
      type: 'info',
      message: `${featureName} is planned for a future stage and is not active yet.`,
    });
  };

  const navLinks = getCustomerNavLinks('settings', navigate);
  const sidebarItems = getCustomerSidebarItems('settings', navigate, handleFutureFeatureClick);

  const accountRows = [
    { label: 'Full Name', value: profile?.fullName || 'Not provided' },
    {
      label: 'Email Address (Read-only)',
      value: profile?.email || 'Not provided',
    },
    { label: 'Mobile Number', value: profile?.mobile || 'Not provided' },
    { label: 'Account Role', value: profile?.role || 'customer', isBadge: true },
    ...(profile?.createdAt
      ? [{ label: 'Account Created', value: profile.createdAt }]
      : []),
  ];

  return (
    <DashboardLayout
      navLinks={navLinks}
      sidebarItems={sidebarItems}
      brandHref="/customer/profile"
      onBrandClick={(event) => {
        event.preventDefault();
        navigate('/customer/profile');
      }}
      pageTitle="Account Settings"
      pageSubtitle="Review your account details, security options, and session controls."
      pageActions={
        <Button
          variant="primary"
          size="md"
          onClick={() => navigate('/customer/settings/change-password')}
          disabled={isLoading || Boolean(loadError)}
        >
          Change Password
        </Button>
      }
      navbarRightContent={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
            {profile?.email || user?.email || 'Customer'}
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
            <Loader size="lg" showLabel label="Loading account settings..." />
          </div>
        </Card>
      ) : loadError ? (
        <Card
          title="Unable to Load Account Settings"
          subtitle="We could not retrieve your account information from the server."
        >
          <div className="space-y-4">
            <p role="alert" className="text-sm text-danger font-medium">
              {loadError}
            </p>
            <Button variant="primary" size="sm" onClick={loadAccountInfo}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {notice?.message && (
            <div
              role="status"
              className="rounded-nm border border-primary/30 bg-primary-light px-4 py-3 text-sm text-text-primary flex items-center justify-between gap-3"
            >
              <p>{notice.message}</p>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-xs font-semibold text-primary hover:underline shrink-0 nm-focus-ring rounded"
              >
                Dismiss
              </button>
            </div>
          )}

          <Card
            title="Account Information"
            subtitle="Registered identity and account metadata"
            headerAction={
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/customer/profile/edit')}
              >
                Edit Profile
              </Button>
            }
          >
            <dl className="divide-y divide-border">
              {accountRows.map((row) => (
                <div
                  key={row.label}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <dt className="text-sm font-medium text-text-secondary">{row.label}</dt>
                  <dd className="text-sm font-semibold text-text-primary break-all sm:text-right">
                    {row.isBadge ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-light text-primary capitalize">
                        {row.value}
                      </span>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>

          <AccountSecurity
            onChangePassword={() => navigate('/customer/settings/change-password')}
            onSignOut={handleSignOut}
            isSigningOut={isSigningOut}
          />
        </div>
      )}
    </DashboardLayout>
  );
}

export default AccountSettings;
