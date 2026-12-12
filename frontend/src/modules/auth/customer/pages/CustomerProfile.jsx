import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Button from '../../../../components/common/Button.jsx';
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
 * NearMate Customer Profile Page (Module 1 - Prompt 02).
 * Route: /customer/profile (Frontend preview route until JWT auth is integrated).
 */
function CustomerProfile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(() => customerProfileService.getPreviewProfile());
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isPhotoBusy, setIsPhotoBusy] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
      message: `${featureName} is planned for a future stage and is not active in this frontend preview.`,
    });
  };

  const handlePhotoSelect = async ({ file, previewUrl }) => {
    const updated = customerProfileService.updatePreviewProfile({ photoUrl: previewUrl });
    setProfile(updated);

    setIsPhotoBusy(true);
    try {
      await customerProfileService.uploadProfilePhoto(file);
    } catch (err) {
      setNotice({
        type: 'warning',
        message: err?.isBackendPending
          ? 'Profile photo preview updated locally in memory. Permanent server upload will be enabled once the backend is connected.'
          : err?.message || 'Unable to upload profile photo.',
      });
    } finally {
      setIsPhotoBusy(false);
    }
  };

  const handlePhotoRemove = async () => {
    const updated = customerProfileService.updatePreviewProfile({ photoUrl: '' });
    setProfile(updated);

    setIsPhotoBusy(true);
    try {
      await customerProfileService.deleteProfilePhoto();
    } catch (err) {
      setNotice({
        type: 'warning',
        message: err?.isBackendPending
          ? 'Profile photo removed from the local preview. Server-side deletion requires backend integration.'
          : err?.message || 'Unable to remove profile photo.',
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
        >
          Edit Profile
        </Button>
      }
      navbarRightContent={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
            {user?.email || 'Authenticated'}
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
      <div className="space-y-6">
        <div
          role="status"
          className="rounded-nm border border-primary/30 bg-primary-light px-4 py-3 text-sm text-text-primary flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
        >
          <p>
            <span className="font-semibold text-primary">Frontend Preview Mode:</span>{' '}
            Displaying sample customer profile data. Backend authentication and database persistence are pending.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/login')}
          >
            Go to Login
          </Button>
        </div>

        {notice && (
          <div
            role="status"
            className={[
              'rounded-nm border px-4 py-3 text-sm flex items-center justify-between gap-3',
              notice.type === 'warning'
                ? 'bg-warning-light border-warning/40 text-text-primary'
                : 'bg-surface border-border text-text-secondary',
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

      <Modal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        title="Change Profile Photo"
        description="Select a JPG, JPEG, PNG, or WEBP image up to 5 MB for your profile preview."
        footer={
          <Button variant="primary" onClick={() => setIsPhotoModalOpen(false)}>
            Done
          </Button>
        }
      >
        <ProfilePhotoUpload
          currentPhotoUrl={profile.photoUrl}
          fullName={profile.fullName}
          onPhotoSelect={handlePhotoSelect}
          onPhotoRemove={handlePhotoRemove}
          disabled={isPhotoBusy}
        />
      </Modal>
    </DashboardLayout>
  );
}

export default CustomerProfile;
