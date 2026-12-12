import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Button from '../../../../components/common/Button.jsx';
import PasswordChangeForm from '../components/PasswordChangeForm.jsx';
import authService from '../../services/authService.js';
import { getCustomerNavLinks, getCustomerSidebarItems } from '../utils/customerNav.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * NearMate Customer Change Password Page (Module 1 - Prompt 09).
 * Route: /customer/settings/change-password
 */
function ChangePassword() {
  const navigate = useNavigate();
  const { user, logout, clearAuth } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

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
    setStatus({
      type: 'info',
      message: `${featureName} is planned for a future stage and is not active yet.`,
    });
  };

  const handleSubmit = async ({ currentPassword, newPassword, confirmPassword }) => {
    setIsSubmitting(true);
    setStatus(null);

    try {
      const result = await authService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      const successMessage =
        result?.message ||
        'Password changed successfully. Please sign in with your new password.';

      setStatus({
        type: 'success',
        title: 'Password Updated',
        message: successMessage,
      });

      clearAuth();
      navigate('/login', {
        replace: true,
        state: { passwordChangedMessage: successMessage },
      });
      return null;
    } catch (err) {
      const mappedFieldErrors = {};
      if (Array.isArray(err?.errors)) {
        err.errors.forEach((item) => {
          if (item.field) {
            mappedFieldErrors[item.field] = item.message;
          }
        });
      }

      setStatus({
        type: 'error',
        title: 'Unable to Change Password',
        message: err?.message || 'Unable to update your password.',
      });

      return mappedFieldErrors;
    } finally {
      setIsSubmitting(false);
    }
  };

  const navLinks = getCustomerNavLinks('change-password', navigate);
  const sidebarItems = getCustomerSidebarItems(
    'change-password',
    navigate,
    handleFutureFeatureClick
  );

  return (
    <DashboardLayout
      navLinks={navLinks}
      sidebarItems={sidebarItems}
      brandHref="/customer/profile"
      onBrandClick={(event) => {
        event.preventDefault();
        navigate('/customer/profile');
      }}
      pageTitle="Change Password"
      pageSubtitle="Update your NearMate account password. You will be asked to sign in again afterward."
      pageActions={
        <Button
          variant="outline"
          size="md"
          onClick={() => navigate('/customer/settings')}
        >
          Back to Settings
        </Button>
      }
      navbarRightContent={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
            {user?.email || 'Customer'}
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
      <div className="max-w-2xl">
        <PasswordChangeForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/customer/settings')}
          isSubmitting={isSubmitting}
          status={status}
        />
      </div>
    </DashboardLayout>
  );
}

export default ChangePassword;
