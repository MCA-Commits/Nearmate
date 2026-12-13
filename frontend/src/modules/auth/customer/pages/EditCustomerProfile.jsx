import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Card from '../../../../components/common/Card.jsx';
import Input from '../../../../components/common/Input.jsx';
import Button from '../../../../components/common/Button.jsx';
import Loader from '../../../../components/common/Loader.jsx';
import ProfilePhotoUpload from '../components/ProfilePhotoUpload.jsx';
import ProfileCompletion from '../components/ProfileCompletion.jsx';
import customerProfileService from '../services/customerProfileService.js';
import { validateProfile } from '../utils/profileValidation.js';
import { getCustomerNavLinks, getCustomerSidebarItems } from '../utils/customerNav.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * NearMate Edit Customer Profile Page (Module 1 - Connected to GET/PATCH /api/v1/customers/me).
 * Route: /customer/profile/edit
 */
function EditCustomerProfile() {
  const navigate = useNavigate();
  const { user, logout, fetchCurrentUser } = useAuth();

  const [initialProfile, setInitialProfile] = useState(null);
  const [formValues, setFormValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    alternateMobile: '',
    photoUrl: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPhotoBusy, setIsPhotoBusy] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const populateForm = useCallback((profile) => {
    setInitialProfile(profile);
    setFormValues({
      firstName: profile?.firstName || '',
      lastName: profile?.lastName || '',
      email: profile?.email || '',
      mobile: profile?.mobile || '',
      alternateMobile: profile?.alternateMobile || '',
      photoUrl: profile?.photoUrl || '',
    });
  }, []);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await customerProfileService.getProfile();
      populateForm(result.profile);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load your profile for editing.');
    } finally {
      setIsLoading(false);
    }
  }, [populateForm]);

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

  const handlePhotoUpload = async (file) => {
    setIsPhotoBusy(true);
    setStatus(null);
    try {
      const result = await customerProfileService.uploadProfilePhoto(file);
      populateForm(result.profile);
      setStatus({
        type: 'success',
        title: 'Photo Updated',
        message: result.message || 'Profile photo uploaded successfully.',
      });
    } finally {
      setIsPhotoBusy(false);
    }
  };

  const handlePhotoRemove = async () => {
    setIsPhotoBusy(true);
    setStatus(null);
    try {
      const result = await customerProfileService.deleteProfilePhoto();
      populateForm(result.profile);
      setStatus({
        type: 'success',
        title: 'Photo Removed',
        message: result.message || 'Profile photo removed successfully.',
      });
    } finally {
      setIsPhotoBusy(false);
    }
  };

  const handleReset = () => {
    if (!initialProfile) return;
    populateForm(initialProfile);
    setErrors({});
    setStatus({
      type: 'info',
      message: 'Form values were reset to the last saved profile details.',
    });
  };

  const handleFutureFeatureClick = (featureName) => {
    setStatus({
      type: 'info',
      message: `${featureName} is planned for a future stage and is not active yet.`,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving) return;
    setStatus(null);

    const { errors: nextErrors, isValid } = validateProfile(formValues);
    setErrors(nextErrors);
    if (!isValid) {
      return;
    }

    setIsSaving(true);
    try {
      const result = await customerProfileService.updateProfile({
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        mobile: formValues.mobile,
        alternateMobile: formValues.alternateMobile,
      });

      populateForm(result.profile);
      try {
        await fetchCurrentUser();
      } catch {
        // Non-blocking refresh of AuthContext summary
      }

      setStatus({
        type: 'success',
        title: 'Profile Updated',
        message: result.message || 'Customer profile updated successfully.',
      });
    } catch (err) {
      if (Array.isArray(err?.errors) && err.errors.length > 0) {
        const mappedFieldErrors = {};
        err.errors.forEach((item) => {
          if (item.field) {
            mappedFieldErrors[item.field] = item.message;
          }
        });
        setErrors((prev) => ({ ...prev, ...mappedFieldErrors }));
      }

      setStatus({
        type: 'error',
        title: err?.status === 409 ? 'Mobile Number Already In Use' : 'Update Failed',
        message: err?.message || 'Unable to save profile changes.',
      });
    } finally {
      setIsSaving(false);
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
            {formValues.email || user?.email || 'Customer'}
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
            <Loader size="lg" showLabel label="Loading profile details..." />
          </div>
        </Card>
      ) : loadError ? (
        <Card
          title="Unable to Load Profile"
          subtitle="We could not retrieve your profile details for editing."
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
          {status?.message && (
            <div
              role={status.type === 'error' ? 'alert' : 'status'}
              aria-live="polite"
              className={[
                'rounded-nm border px-4 py-3 text-sm',
                status.type === 'error'
                  ? 'bg-danger-light border-danger/30 text-danger'
                  : status.type === 'success'
                    ? 'bg-success-light border-success/30 text-success'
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
              subtitle="Upload, replace, or remove your profile image"
            >
              <ProfilePhotoUpload
                currentPhotoUrl={formValues.photoUrl}
                fullName={`${formValues.firstName} ${formValues.lastName}`.trim()}
                onUpload={handlePhotoUpload}
                onRemove={handlePhotoRemove}
                loading={isPhotoBusy}
                disabled={isSaving}
              />
            </Card>

            <Card
              title="Personal & Contact Information"
              subtitle="Primary contact details are used for service provider coordination"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <Input
                  id="edit-first-name"
                  name="firstName"
                  type="text"
                  label="First Name"
                  placeholder="Enter your first name"
                  value={formValues.firstName}
                  onChange={handleFieldChange('firstName')}
                  error={errors.firstName}
                  disabled={isSaving}
                  required
                />

                <Input
                  id="edit-last-name"
                  name="lastName"
                  type="text"
                  label="Last Name"
                  placeholder="Enter your last name"
                  value={formValues.lastName}
                  onChange={handleFieldChange('lastName')}
                  error={errors.lastName}
                  disabled={isSaving}
                  required
                />

                <Input
                  id="edit-email"
                  name="email"
                  type="email"
                  label="Primary Email Address"
                  helperText="Email cannot be changed until email verification is enabled"
                  value={formValues.email}
                  disabled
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
      )}
    </DashboardLayout>
  );
}

export default EditCustomerProfile;
