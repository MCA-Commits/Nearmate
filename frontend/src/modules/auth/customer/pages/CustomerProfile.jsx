import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';
import Loader from '../../../../components/common/Loader.jsx';
import Modal from '../../../../components/common/Modal.jsx';
import ProfileHeader from '../components/ProfileHeader.jsx';
import ProfileCompletion from '../components/ProfileCompletion.jsx';
import ProfileInformation from '../components/ProfileInformation.jsx';
import ContactInformation from '../components/ContactInformation.jsx';
import ProfilePhotoUpload from '../components/ProfilePhotoUpload.jsx';
import customerProfileService from '../services/customerProfileService.js';
import { getCustomerNavLinks, getCustomerSidebarItems } from '../utils/customerNav.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * NearMate Customer Profile Page (Module 1 - Connected to GET /api/v1/customers/me).
 * Route: /customer/profile
 */
function CustomerProfile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isPhotoBusy, setIsPhotoBusy] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await customerProfileService.getProfile();
      setProfile(result.profile);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load your customer profile.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleFutureFeatureClick = (featureName) => {
    setNotice({
      type: 'info',
      message: `${featureName} is planned for a future stage and is not active yet.`,
    });
  };

  const handlePhotoUpload = async (file) => {
    setIsPhotoBusy(true);
    setNotice(null);
    try {
      const result = await customerProfileService.uploadProfilePhoto(file);
      setProfile(result.profile);
      setNotice({
        type: 'success',
        message: result.message || 'Profile photo uploaded successfully.',
      });
    } finally {
      setIsPhotoBusy(false);
    }
  };

  const handlePhotoRemove = async () => {
    setIsPhotoBusy(true);
    setNotice(null);
    try {
      const result = await customerProfileService.deleteProfilePhoto();
      setProfile(result.profile);
      setNotice({
        type: 'success',
        message: result.message || 'Profile photo removed successfully.',
      });
    } finally {
      setIsPhotoBusy(false);
    }
  };

  const handleViewAccountInfo = () => {
    const target = document.getElementById('account-information');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navLinks = getCustomerNavLinks('profile', navigate);
  const sidebarItems = getCustomerSidebarItems('profile', navigate, handleFutureFeatureClick);

  return (
    <DashboardLayout
      navLinks={navLinks}
      sidebarItems={sidebarItems}
      brandHref="/customer/profile"
      onBrandClick={(event) => {
        event.preventDefault();
        navigate('/customer/profile');
      }}
      pageTitle="My Profile"
      pageSubtitle="View and manage your NearMate customer profile and contact information."
      pageActions={
        <Button
          variant="primary"
          size="md"
          onClick={() => navigate('/customer/profile/edit')}
          disabled={isLoading || Boolean(loadError)}
        >
          Edit Profile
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
            onClick={handleLogout}
            loading={isLoggingOut}
          >
            Sign Out
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <Card padding="lg">
          <div className="py-12 flex justify-center">
            <Loader size="lg" showLabel label="Loading your profile..." />
          </div>
        </Card>
      ) : loadError ? (
        <Card
          title="Unable to Load Profile"
          subtitle="We could not retrieve your profile details from the server."
        >
          <div className="space-y-4">
            <p role="alert" className="text-sm text-danger font-medium">
              {loadError}
            </p>
            <Button variant="primary" size="sm" onClick={loadProfile}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {notice && (
            <div
              role="status"
              className={[
                'rounded-nm border px-4 py-3 text-sm flex items-center justify-between gap-3',
                notice.type === 'success'
                  ? 'bg-success-light border-success/30 text-success'
                  : notice.type === 'warning'
                    ? 'bg-warning-light border-warning/40 text-text-primary'
                    : 'bg-primary-light border-primary/30 text-text-primary',
              ].join(' ')}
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

          <ProfileHeader
            profile={profile}
            onEditProfile={() => navigate('/customer/profile/edit')}
            onChangePhoto={() => setIsPhotoModalOpen(true)}
            onViewAccountInfo={handleViewAccountInfo}
          />

          <ProfileCompletion profile={profile} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ProfileInformation profile={profile} />
            <ContactInformation profile={profile} />
          </div>
        </div>
      )}

      <Modal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        title="Change Profile Photo"
        description="Select a JPG, JPEG, PNG, or WEBP image up to 5 MB."
        footer={
          <Button variant="primary" onClick={() => setIsPhotoModalOpen(false)}>
            Done
          </Button>
        }
      >
        <ProfilePhotoUpload
          currentPhotoUrl={profile?.photoUrl || ''}
          fullName={profile?.fullName || ''}
          onUpload={handlePhotoUpload}
          onRemove={handlePhotoRemove}
          loading={isPhotoBusy}
        />
      </Modal>
    </DashboardLayout>
  );
}

export default CustomerProfile;
