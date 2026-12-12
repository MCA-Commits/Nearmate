import { useEffect, useId, useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Input from '../../../components/common/Input.jsx';
import Loader from '../../../components/common/Loader.jsx';
import ProviderProfileCard from '../components/ProviderProfileCard.jsx';
import {
  MAX_BUSINESS_IMAGES,
  PROVIDER_TYPE_OPTIONS,
  PROVIDER_TYPES,
} from '../constants/providerConstants.js';
import {
  createProviderProfile,
  updateMyProviderProfile,
  uploadProviderFile,
} from '../services/providerApi.js';
import {
  isSafeMediaUrl,
  validateFileSelection,
  validateProviderProfileForm,
} from '../utils/validation.js';

function mapProfileToForm(profile) {
  const coords = profile?.location?.coordinates;
  return {
    providerType: profile?.providerType || PROVIDER_TYPES.INDIVIDUAL,
    businessName: profile?.businessName || '',
    ownerName: profile?.ownerName || '',
    contactNumber: profile?.contactNumber || '',
    whatsappNumber: profile?.whatsappNumber || '',
    email: profile?.email || '',
    businessDescription: profile?.businessDescription || '',
    yearsOfExperience:
      profile?.yearsOfExperience !== undefined ? String(profile.yearsOfExperience) : '0',
    address: profile?.address || '',
    city: profile?.city || '',
    pinCode: profile?.pinCode || '',
    landmark: profile?.location?.landmark || '',
    longitude: Array.isArray(coords) && coords.length === 2 ? String(coords[0]) : '',
    latitude: Array.isArray(coords) && coords.length === 2 ? String(coords[1]) : '',
    profileImage: profile?.profileImage || null,
    businessImages: Array.isArray(profile?.businessImages) ? profile.businessImages : [],
  };
}

function ProviderProfile({
  profile,
  hasProfile = false,
  loading = false,
  onProfileSaved,
}) {
  const descId = useId();
  const profileImgInputId = useId();
  const businessImgInputId = useId();

  const [form, setForm] = useState(() => mapProfileToForm(profile));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [profileImageUrlInput, setProfileImageUrlInput] = useState(
    profile?.profileImage?.url || ''
  );
  const [businessImageUrlInput, setBusinessImageUrlInput] = useState('');
  const [mediaMessage, setMediaMessage] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  useEffect(() => {
    setForm(mapProfileToForm(profile));
    setProfileImageUrlInput(profile?.profileImage?.url || '');
  }, [profile]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader size="lg" showLabel label="Loading provider profile..." />
      </div>
    );
  }

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleDetectLocation = () => {
    setMediaMessage('');
    if (!window.navigator?.geolocation) {
      setMediaMessage('Geolocation is not supported by your browser.');
      return;
    }

    window.navigator.geolocation.getCurrentPosition(
      (position) => {
        updateField('latitude', String(Number(position.coords.latitude.toFixed(6))));
        updateField('longitude', String(Number(position.coords.longitude.toFixed(6))));
        setMediaMessage('Location coordinates captured from browser GPS.');
      },
      () => {
        setMediaMessage('Unable to fetch GPS location. Please enter coordinates manually.');
      }
    );
  };

  const handleProfileImageFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateFileSelection(file, 'image');
    if (validationError) {
      setMediaMessage(validationError);
      return;
    }

    setUploadingMedia(true);
    setMediaMessage('');
    try {
      const uploaded = await uploadProviderFile(file, 'profile');
      updateField('profileImage', uploaded);
      setProfileImageUrlInput(uploaded.url);
      setMediaMessage('Profile image uploaded.');
    } catch (err) {
      setMediaMessage(
        err?.message ||
          'Cloud upload unavailable. You can paste a hosted profile image URL instead.'
      );
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleApplyProfileImageUrl = () => {
    setMediaMessage('');
    if (!profileImageUrlInput.trim()) {
      updateField('profileImage', null);
      return;
    }
    if (!isSafeMediaUrl(profileImageUrlInput)) {
      setMediaMessage('Please enter a valid http(s) profile image URL.');
      return;
    }
    updateField('profileImage', {
      url: profileImageUrlInput.trim(),
      mimeType: 'image/jpeg',
      size: 0,
    });
  };

  const handleBusinessImageFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (form.businessImages.length >= MAX_BUSINESS_IMAGES) {
      setMediaMessage(`Maximum ${MAX_BUSINESS_IMAGES} business images allowed.`);
      return;
    }

    const validationError = validateFileSelection(file, 'image');
    if (validationError) {
      setMediaMessage(validationError);
      return;
    }

    setUploadingMedia(true);
    setMediaMessage('');
    try {
      const uploaded = await uploadProviderFile(file, 'business');
      updateField('businessImages', [...form.businessImages, uploaded]);
      setMediaMessage('Business photo uploaded.');
    } catch (err) {
      setMediaMessage(
        err?.message ||
          'Cloud upload unavailable. You can paste a hosted business photo URL instead.'
      );
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleAddBusinessImageUrl = () => {
    setMediaMessage('');
    if (form.businessImages.length >= MAX_BUSINESS_IMAGES) {
      setMediaMessage(`Maximum ${MAX_BUSINESS_IMAGES} business images allowed.`);
      return;
    }
    if (!isSafeMediaUrl(businessImageUrlInput)) {
      setMediaMessage('Please enter a valid http(s) image URL.');
      return;
    }
    updateField('businessImages', [
      ...form.businessImages,
      { url: businessImageUrlInput.trim(), mimeType: 'image/jpeg', size: 0 },
    ]);
    setBusinessImageUrlInput('');
  };

  const handleRemoveBusinessImage = (index) => {
    updateField(
      'businessImages',
      form.businessImages.filter((_, idx) => idx !== index)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const validationErrors = validateProviderProfileForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      providerType: form.providerType,
      businessName: form.businessName.trim(),
      ownerName: form.ownerName.trim(),
      contactNumber: form.contactNumber.trim(),
      whatsappNumber: form.whatsappNumber.trim(),
      email: form.email.trim(),
      businessDescription: form.businessDescription.trim(),
      yearsOfExperience: Number(form.yearsOfExperience || 0),
      address: form.address.trim(),
      city: form.city.trim(),
      pinCode: form.pinCode.trim(),
      profileImage: form.profileImage,
      businessImages: form.businessImages,
      location: {
        type: 'Point',
        landmark: form.landmark.trim(),
        ...(form.longitude !== '' && form.latitude !== ''
          ? { coordinates: [Number(form.longitude), Number(form.latitude)] }
          : {}),
      },
    };

    setSaving(true);
    try {
      const saved = hasProfile
        ? await updateMyProviderProfile(payload)
        : await createProviderProfile(payload);
      setSuccessMessage(
        hasProfile
          ? 'Provider profile updated successfully.'
          : 'Provider profile created successfully.'
      );
      if (onProfileSaved) {
        await onProfileSaved(saved);
      }
    } catch (err) {
      if (err?.errors && typeof err.errors === 'object') {
        setErrors(err.errors);
      }
      setServerError(err?.message || 'Unable to save provider profile.');
    } finally {
      setSaving(false);
    }
  };

  const isBusiness = form.providerType === PROVIDER_TYPES.BUSINESS;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2">
        <Card
          title={hasProfile ? 'Edit Provider Profile' : 'Create Provider Profile'}
          subtitle="Manage your business details, contact numbers, location, and photographs."
        >
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {serverError && (
              <div
                role="alert"
                className="rounded-nm border border-danger/30 bg-danger-light px-4 py-3 text-sm text-danger font-medium"
              >
                {serverError}
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="rounded-nm border border-success/30 bg-success-light px-4 py-3 text-sm text-success font-medium"
              >
                {successMessage}
              </div>
            )}

            {/* Provider Type */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-text-primary">
                Provider Type <span className="text-danger">*</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROVIDER_TYPE_OPTIONS.map((option) => {
                  const selected = form.providerType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => updateField('providerType', option.value)}
                      aria-pressed={selected}
                      className={[
                        'text-left p-3.5 rounded-nm border transition-colors nm-focus-ring',
                        selected
                          ? 'border-primary bg-primary-light'
                          : 'border-border bg-surface hover:bg-background',
                      ].join(' ')}
                    >
                      <p
                        className={`text-sm font-semibold ${
                          selected ? 'text-primary' : 'text-text-primary'
                        }`}
                      >
                        {option.label}
                      </p>
                      <p className="mt-1 text-xs text-text-secondary">{option.description}</p>
                    </button>
                  );
                })}
              </div>
              {errors.providerType && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {errors.providerType}
                </p>
              )}
            </div>

            {/* Identity & Business Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={isBusiness ? 'Business / Shop Name' : 'Trade / Display Name (Optional)'}
                placeholder={isBusiness ? 'e.g., Sri Murugan Auto Works' : 'e.g., Kumar Electricals'}
                value={form.businessName}
                onChange={(e) => updateField('businessName', e.target.value)}
                error={errors.businessName}
                required={isBusiness}
              />

              <Input
                label="Owner / Worker Name"
                placeholder="Full name"
                value={form.ownerName}
                onChange={(e) => updateField('ownerName', e.target.value)}
                error={errors.ownerName}
                required
              />

              <Input
                type="number"
                min="0"
                max="80"
                label="Years of Experience"
                placeholder="e.g., 5"
                value={form.yearsOfExperience}
                onChange={(e) => updateField('yearsOfExperience', e.target.value)}
                error={errors.yearsOfExperience}
              />

              <Input
                type="email"
                label="Business Email"
                placeholder="provider@example.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                error={errors.email}
                required
              />
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                type="tel"
                label="Contact Number"
                placeholder="+91 98765 43210"
                value={form.contactNumber}
                onChange={(e) => updateField('contactNumber', e.target.value)}
                error={errors.contactNumber}
                required
              />
              <Input
                type="tel"
                label="WhatsApp Number"
                placeholder="+91 98765 43210"
                value={form.whatsappNumber}
                onChange={(e) => updateField('whatsappNumber', e.target.value)}
                error={errors.whatsappNumber}
                helperText="Used by customers for quick WhatsApp coordination."
              />
            </div>

            {/* Business Description */}
            <div>
              <label
                htmlFor={descId}
                className="block text-sm font-medium text-text-primary mb-1.5"
              >
                Business / Work Description
              </label>
              <textarea
                id={descId}
                rows={3}
                value={form.businessDescription}
                onChange={(e) => updateField('businessDescription', e.target.value)}
                placeholder="Highlight your specialties, certifications, emergency support, and service quality."
                className="w-full rounded-nm bg-surface text-sm text-text-primary px-3.5 py-2.5 border border-border placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/20"
              />
              {errors.businessDescription && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
                  {errors.businessDescription}
                </p>
              )}
            </div>

            {/* Address & Location */}
            <div className="space-y-4 pt-3 border-t border-border">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="text-sm font-semibold text-text-primary">
                  Address & Location Information
                </h3>
                <Button type="button" size="sm" variant="outline" onClick={handleDetectLocation}>
                  Detect GPS Coordinates
                </Button>
              </div>

              <Input
                label="Address"
                placeholder="Door no, street name, area"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                error={errors.address}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="City / Town / Village"
                  placeholder="e.g., Erode"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  error={errors.city}
                  required
                />
                <Input
                  label="PIN Code"
                  placeholder="6-digit PIN"
                  value={form.pinCode}
                  onChange={(e) => updateField('pinCode', e.target.value)}
                  error={errors.pinCode}
                  required
                />
                <Input
                  label="Landmark (Optional)"
                  placeholder="Near bus stand"
                  value={form.landmark}
                  onChange={(e) => updateField('landmark', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Latitude (Optional)"
                  placeholder="e.g., 11.341036"
                  value={form.latitude}
                  onChange={(e) => updateField('latitude', e.target.value)}
                />
                <Input
                  label="Longitude (Optional)"
                  placeholder="e.g., 77.717164"
                  value={form.longitude}
                  onChange={(e) => updateField('longitude', e.target.value)}
                />
              </div>
              {errors.location && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {errors.location}
                </p>
              )}
            </div>

            {/* Media Uploads */}
            <div className="space-y-4 pt-3 border-t border-border">
              <h3 className="text-sm font-semibold text-text-primary">
                Profile & Business Photographs
              </h3>

              {mediaMessage && (
                <p className="text-xs font-medium text-primary">{mediaMessage}</p>
              )}

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-text-secondary">
                    Profile Image (JPG, PNG, WEBP up to 5 MB)
                  </span>
                  <label
                    htmlFor={profileImgInputId}
                    className="inline-flex items-center justify-center h-9 px-3 rounded-nm text-xs font-medium bg-surface text-text-primary border border-border hover:bg-background cursor-pointer nm-focus-ring"
                  >
                    {uploadingMedia ? 'Uploading...' : 'Upload Profile Image'}
                  </label>
                  <input
                    id={profileImgInputId}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleProfileImageFile}
                    disabled={uploadingMedia}
                    className="sr-only"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="https://example.com/profile-photo.jpg"
                    value={profileImageUrlInput}
                    onChange={(e) => setProfileImageUrlInput(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleApplyProfileImageUrl}
                    className="shrink-0"
                  >
                    Apply URL
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-text-secondary">
                    Business Photographs ({form.businessImages.length}/{MAX_BUSINESS_IMAGES})
                  </span>
                  <label
                    htmlFor={businessImgInputId}
                    className="inline-flex items-center justify-center h-9 px-3 rounded-nm text-xs font-medium bg-surface text-text-primary border border-border hover:bg-background cursor-pointer nm-focus-ring"
                  >
                    {uploadingMedia ? 'Uploading...' : 'Upload Business Photo'}
                  </label>
                  <input
                    id={businessImgInputId}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleBusinessImageFile}
                    disabled={uploadingMedia}
                    className="sr-only"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="https://example.com/shop-front.jpg"
                    value={businessImageUrlInput}
                    onChange={(e) => setBusinessImageUrlInput(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddBusinessImageUrl}
                    className="shrink-0"
                  >
                    Add Photo URL
                  </Button>
                </div>

                {form.businessImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {form.businessImages.map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className="relative rounded-nm border border-border overflow-hidden bg-background"
                      >
                        <img
                          src={img.url}
                          alt={`Business ${idx + 1}`}
                          className="w-full h-24 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveBusinessImage(idx)}
                          className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-secondary/85 text-white text-xs hover:bg-danger"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-border">
              <Button type="submit" variant="primary" loading={saving}>
                {hasProfile ? 'Save Profile Changes' : 'Create Provider Profile'}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <div>
        <ProviderProfileCard profile={profile} />
      </div>
    </div>
  );
}

export default ProviderProfile;
