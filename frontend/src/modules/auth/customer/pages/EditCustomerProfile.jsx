import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Card from '../../../../components/common/Card.jsx';
import Input from '../../../../components/common/Input.jsx';
import Button from '../../../../components/common/Button.jsx';
import ProfilePhotoUpload from '../components/ProfilePhotoUpload.jsx';
import ProfileCompletion from '../components/ProfileCompletion.jsx';
import customerProfileService from '../services/customerProfileService.js';
import { validateProfile } from '../utils/profileValidation.js';
import { getCustomerNavLinks, getCustomerSidebarItems } from '../utils/customerNav.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * NearMate Edit Customer Profile Page (Module 1 - Prompt 02).
 * Route: /customer/profile/edit
 */
function EditCustomerProfile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [initialProfile, setInitialProfile] = useState(() =>
    customerProfileService.getPreviewProfile()
  );
  const [formValues, setFormValues] = useState(() => ({
    fullName: initialProfile.fullName || '',
    email: initialProfile.email || '',
    mobile: initialProfile.mobile || '',
    alternateMobile: initialProfile.alternateMobile || '',
    photoUrl: initialProfile.photoUrl || '',
  }));
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleFieldChange = (field) => (event) => {
    const value = event.target.value;
    setFormValues((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (status) {
      setStatus(null);
    }
  };

  const handlePhotoSelect = ({ file, previewUrl }) => {
    setSelectedPhotoFile(file);
    setFormValues((prev) => ({ ...prev, photoUrl: previewUrl }));
    setStatus(null);
  };

  const handlePhotoRemove = () => {
    setSelectedPhotoFile(null);
    setFormValues((prev) => ({ ...prev, photoUrl: '' }));
    setStatus(null);
  };

  const handleReset = () => {
    setFormValues({
      fullName: initialProfile.fullName || '',
      email: initialProfile.email || '',
      mobile: initialProfile.mobile || '',
      alternateMobile: initialProfile.alternateMobile || '',
      photoUrl: initialProfile.photoUrl || '',
    });
    setSelectedPhotoFile(null);
    setErrors({});
    setStatus({
      type: 'info',
      message: 'Form values were reset to the last loaded profile details.',
    });
  };

  const handleFutureFeatureClick = (featureName) => {
    setStatus({
      type: 'info',
      message: `${featureName} is planned for a future stage and is not active in this frontend preview.`,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus(null);

    const { errors: nextErrors, isValid } = validateProfile(formValues);
    setErrors(nextErrors);
    if (!isValid) {
      return;
    }

    const sanitizedPayload = {
      fullName: formValues.fullName.trim(),
      email: formValues.email.trim(),
      mobile: formValues.mobile.replace(/[\s-]/g, ''),
      alternateMobile: formValues.alternateMobile.replace(/[\s-]/g, ''),
      photoUrl: formValues.photoUrl,
    };

    const updatedPreview = customerProfileService.updatePreviewProfile(sanitizedPayload);
    setInitialProfile(updatedPreview);

    setIsSaving(true);
    try {
      if (selectedPhotoFile) {
        await customerProfileService.uploadProfilePhoto(selectedPhotoFile);
      }
      await customerProfileService.updateCustomerProfile(sanitizedPayload);
    } catch (err) {
      setStatus({
        type: err?.isBackendPending ? 'warning' : 'error',
        title: err?.isBackendPending ? 'Frontend Preview Updated (Backend Pending)' : 'Update Failed',
        message: err?.isBackendPending
          ? 'Your profile changes passed validation and are visible in the local frontend preview, but they were not permanently saved because the NearMate backend is not connected yet.'
          : err?.message || 'Unable to save profile changes.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const navLinks = getCustomerNavLinks('edit-profile', navigate);
  const sidebarItems = getCustomerSidebarItems('edit-profile', navigate, handleFutureFeatureClick);

  return (
    <DashboardLayout
      navLinks={navLinks}
      sidebarItems={sidebarItems}
      brandHref="/customer/profile"
      onBrandClick={(event) => {
        event.preventDefault();
        navigate('/customer/profile');
      }}
      pageTitle="Edit Profile"
      pageSubtitle="Update your personal details, contact numbers, and profile photograph."
      pageActions={
        <Button
          variant="outline"
          size="md"
          onClick={() => navigate('/customer/profile')}
        >
          Back to Profile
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
        {status?.message && (
          <div
            role={status.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={[
              'rounded-nm border px-4 py-3 text-sm',
              status.type === 'error'
                ? 'bg-danger-light border-danger/30 text-danger'
                : status.type === 'warning'
                  ? 'bg-warning-light border-warning/40 text-text-primary'
                  : 'bg-primary-light border-primary/30 text-text-primary',
            ].join(' ')}
          >
            {status.title && <p className="font-semibold mb-0.5">{status.title}</p>}
            <p>{status.message}</p>
          </div>
        )}

        <ProfileCompletion profile={formValues} />

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <Card
            title="Profile Photograph"
            subtitle="Preview, change, or remove your profile image"
          >
            <ProfilePhotoUpload
              currentPhotoUrl={formValues.photoUrl}
              fullName={formValues.fullName}
              onPhotoSelect={handlePhotoSelect}
              onPhotoRemove={handlePhotoRemove}
              disabled={isSaving}
            />
          </Card>

          <Card
            title="Personal & Contact Information"
            subtitle="Primary contact details are used for service provider coordination"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div className="sm:col-span-2">
                <Input
                  id="edit-full-name"
                  name="fullName"
                  type="text"
                  label="Full Name"
                  placeholder="Enter your full name"
                  value={formValues.fullName}
                  onChange={handleFieldChange('fullName')}
                  error={errors.fullName}
                  disabled={isSaving}
                  required
                />
              </div>

              <Input
                id="edit-email"
                name="email"
                type="email"
                label="Primary Email Address"
                placeholder="you@example.com"
                helperText="Used as your primary account and booking email"
                value={formValues.email}
                onChange={handleFieldChange('email')}
                error={errors.email}
                disabled={isSaving}
                required
              />

              <Input
                id="edit-mobile"
                name="mobile"
                type="tel"
                label="Primary Mobile Number"
                placeholder="9876543210"
                inputMode="numeric"
                maxLength={12}
                helperText="10-digit Indian mobile number starting with 6–9"
                value={formValues.mobile}
                onChange={handleFieldChange('mobile')}
                error={errors.mobile}
                disabled={isSaving}
                required
              />

              <div className="sm:col-span-2">
                <Input
                  id="edit-alternate-mobile"
                  name="alternateMobile"
                  type="tel"
                  label="Alternate Contact Number (Optional)"
                  placeholder="Optional secondary 10-digit mobile number"
                  inputMode="numeric"
                  maxLength={12}
                  helperText="Leave blank if you do not have an alternate number"
                  value={formValues.alternateMobile}
                  onChange={handleFieldChange('alternateMobile')}
                  error={errors.alternateMobile}
                  disabled={isSaving}
                />
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-border flex flex-wrap items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/customer/profile')}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={isSaving}
              >
                Reset Changes
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={isSaving}
              >
                {isSaving ? 'Saving Changes...' : 'Save Changes'}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default EditCustomerProfile;
