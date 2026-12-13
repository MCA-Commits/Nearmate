import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, ImagePlus, MapPin, Trash2, Zap } from 'lucide-react';
import Button from '../../../components/common/Button.jsx';
import Input from '../../../components/common/Input.jsx';
import Card from '../../../components/common/Card.jsx';
import ProviderDetails from './ProviderDetails.jsx';
import { BOOKING_TYPES, MAX_IMAGE_COUNT } from '../utils/bookingConstants.js';
import { validateBookingForm, validateImageFiles } from '../utils/bookingValidation.js';
import { formatCurrency } from '../utils/formatters.js';

function BookingForm({
  services = [],
  providers = [],
  initialServiceId = '',
  initialProviderId = '',
  onSubmit,
  submitting = false,
}) {
  const [values, setValues] = useState({
    serviceId: initialServiceId || services[0]?.id || '',
    providerId: initialProviderId || '',
    bookingType: 'Instant Booking',
    broadcastEmergency: true,
    problemDescription: '',
    scheduledDate: '',
    scheduledTime: '',
    address: '',
    landmark: '',
    city: '',
    pincode: '',
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState('');

  useEffect(() => {
    if (!values.serviceId && services.length > 0) {
      setValues((prev) => ({ ...prev, serviceId: services[0].id }));
    }
  }, [services, values.serviceId]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === values.serviceId) || null,
    [services, values.serviceId]
  );

  const matchingProviders = useMemo(() => {
    if (!selectedService) return providers;
    const byService = providers.filter(
      (p) => p.services?.includes(selectedService.id) || p.category === selectedService.category
    );
    return byService.length > 0 ? byService : providers;
  }, [providers, selectedService]);

  useEffect(() => {
    if (
      values.bookingType !== 'Emergency Booking' &&
      !values.providerId &&
      matchingProviders.length > 0
    ) {
      setValues((prev) => ({ ...prev, providerId: matchingProviders[0].id }));
    }
  }, [matchingProviders, values.bookingType, values.providerId]);

  const selectedProvider = useMemo(
    () => providers.find((p) => p.id === values.providerId) || null,
    [providers, values.providerId]
  );

  useEffect(() => {
    const urls = images.map((file) => window.URL.createObjectURL(file));
    setImagePreviews(urls);
    return () => {
      urls.forEach((u) => window.URL.revokeObjectURL(u));
    };
  }, [images]);

  const handleFieldChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFileChange = (event) => {
    const selected = Array.from(event.target.files || []);
    const { files: nextFiles, errors: fileErrors } = validateImageFiles(images, selected);
    setImages(nextFiles);
    setImageError(fileErrors.join(' '));
    event.target.value = '';
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImageError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const isBroadcastEmergency =
      values.bookingType === 'Emergency Booking' && values.broadcastEmergency;

    const validationErrors = validateBookingForm({
      ...values,
      providerId: isBroadcastEmergency ? 'broadcast' : values.providerId,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const formData = new window.FormData();
    formData.append('serviceId', selectedService?.id || values.serviceId);
    formData.append('serviceName', selectedService?.name || 'Essential Service');
    formData.append('serviceCategory', selectedService?.category || '');
    formData.append('servicePrice', String(selectedService?.startingPrice || 0));
    formData.append('bookingType', values.bookingType);
    formData.append('broadcastEmergency', String(isBroadcastEmergency));

    if (!isBroadcastEmergency && selectedProvider) {
      formData.append('providerId', selectedProvider.id);
      formData.append('providerName', selectedProvider.businessName || selectedProvider.ownerName);
      formData.append('providerPhone', selectedProvider.phone || '');
      formData.append('providerWhatsapp', selectedProvider.whatsapp || '');
      formData.append('providerRating', String(selectedProvider.rating || 0));
    }

    formData.append('problemDescription', values.problemDescription.trim());
    formData.append('scheduledDate', values.scheduledDate || '');
    formData.append('scheduledTime', values.scheduledTime || '');
    formData.append(
      'serviceLocation',
      JSON.stringify({
        address: values.address.trim(),
        landmark: values.landmark.trim(),
        city: values.city.trim(),
        pincode: values.pincode.trim(),
      })
    );

    images.forEach((file) => {
      formData.append('problemImages', file);
    });

    await onSubmit(formData);
  };

  const isEmergency = values.bookingType === 'Emergency Booking';
  const isScheduled = values.bookingType === 'Scheduled Booking';

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <Card title="1. Service & Booking Type" subtitle="Choose what you need and how quickly you need it">
        <div className="space-y-5">
          <div>
            <label htmlFor="booking-service" className="block text-sm font-medium text-text-primary mb-1.5">
              Required Service <span className="text-danger">*</span>
            </label>
            <select
              id="booking-service"
              value={values.serviceId}
              onChange={(e) => {
                handleFieldChange('serviceId', e.target.value);
                handleFieldChange('providerId', '');
              }}
              className="w-full h-10 px-3.5 rounded-nm bg-surface border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="">Select a service...</option>
              {services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.name} — {srv.category} ({formatCurrency(srv.startingPrice)})
                </option>
              ))}
            </select>
            {errors.serviceId && (
              <p className="mt-1.5 text-xs font-medium text-danger">{errors.serviceId}</p>
            )}
          </div>

          <div>
            <span className="block text-sm font-medium text-text-primary mb-2">
              Booking Type <span className="text-danger">*</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {BOOKING_TYPES.map((type) => {
                const active = values.bookingType === type;
                const Icon =
                  type === 'Emergency Booking'
                    ? AlertTriangle
                    : type === 'Scheduled Booking'
                      ? Calendar
                      : Zap;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleFieldChange('bookingType', type)}
                    className={[
                      'flex items-start gap-2.5 p-3.5 rounded-nm border text-left transition-colors nm-focus-ring',
                      active
                        ? type === 'Emergency Booking'
                          ? 'bg-danger-light border-danger text-danger'
                          : 'bg-primary-light border-primary text-primary'
                        : 'bg-surface border-border text-text-primary hover:bg-background',
                    ].join(' ')}
                  >
                    <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">{type}</p>
                      <p className="text-xs text-text-secondary mt-0.5">
                        {type === 'Instant Booking' && 'Immediate request to a provider'}
                        {type === 'Scheduled Booking' && 'Pick a preferred date & time'}
                        {type === 'Emergency Booking' && 'Broadcast urgently nearby'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {isEmergency && (
            <label className="flex items-start gap-2.5 p-3.5 rounded-nm bg-danger-light border border-danger/20 cursor-pointer">
              <input
                type="checkbox"
                checked={values.broadcastEmergency}
                onChange={(e) => handleFieldChange('broadcastEmergency', e.target.checked)}
                className="mt-0.5 rounded border-border text-danger focus:ring-danger"
              />
              <span className="text-xs text-text-primary">
                <strong className="block text-danger">Broadcast to all eligible nearby providers</strong>
                First available nearby provider to accept is atomically assigned to your emergency request.
              </span>
            </label>
          )}
        </div>
      </Card>

      <Card
        title="2. Preferred Service Provider"
        subtitle={
          isEmergency && values.broadcastEmergency
            ? 'Emergency broadcast enabled — nearby providers will be notified automatically'
            : 'Review pricing, ratings, and availability before booking'
        }
      >
        <div className="space-y-4">
          {!(isEmergency && values.broadcastEmergency) && (
            <div>
              <label htmlFor="booking-provider" className="block text-sm font-medium text-text-primary mb-1.5">
                Select Provider <span className="text-danger">*</span>
              </label>
              <select
                id="booking-provider"
                value={values.providerId}
                onChange={(e) => handleFieldChange('providerId', e.target.value)}
                className="w-full h-10 px-3.5 rounded-nm bg-surface border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="">Choose a provider...</option>
                {matchingProviders.map((prov) => (
                  <option key={prov.id} value={prov.id}>
                    {prov.businessName} — {prov.rating}★ ({prov.distanceKm} km, {prov.availability})
                  </option>
                ))}
              </select>
              {errors.providerId && (
                <p className="mt-1.5 text-xs font-medium text-danger">{errors.providerId}</p>
              )}
            </div>
          )}

          <ProviderDetails
            provider={isEmergency && values.broadcastEmergency ? null : selectedProvider}
            servicePrice={selectedService?.startingPrice}
            showContactActions={false}
          />
        </div>
      </Card>

      <Card title="3. Problem Details & Schedule" subtitle="Describe the issue and attach photographs if helpful">
        <div className="space-y-4">
          {isScheduled && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                type="date"
                label="Service Date"
                value={values.scheduledDate}
                onChange={(e) => handleFieldChange('scheduledDate', e.target.value)}
                error={errors.scheduledDate}
                required
              />
              <Input
                type="time"
                label="Preferred Time"
                value={values.scheduledTime}
                onChange={(e) => handleFieldChange('scheduledTime', e.target.value)}
                error={errors.scheduledTime}
                required
              />
            </div>
          )}

          <div>
            <label htmlFor="problem-description" className="block text-sm font-medium text-text-primary mb-1.5">
              Problem Description <span className="text-danger">*</span>
            </label>
            <textarea
              id="problem-description"
              rows={4}
              placeholder="Explain what happened, symptoms, vehicle/appliance model, or urgency..."
              value={values.problemDescription}
              onChange={(e) => handleFieldChange('problemDescription', e.target.value)}
              className={[
                'w-full p-3 rounded-nm bg-surface border text-sm text-text-primary placeholder:text-slate-400',
                'focus:outline-none focus:ring-2',
                errors.problemDescription
                  ? 'border-danger focus:border-danger focus:ring-danger/20'
                  : 'border-border focus:border-primary focus:ring-primary/20',
              ].join(' ')}
            />
            <div className="mt-1 flex items-center justify-between text-xs">
              {errors.problemDescription ? (
                <span className="font-medium text-danger">{errors.problemDescription}</span>
              ) : (
                <span className="text-text-secondary">Minimum 10 characters</span>
              )}
              <span className="text-text-secondary">{values.problemDescription.length}/2000</span>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-text-primary mb-1.5">
              Problem Photographs (Optional, up to {MAX_IMAGE_COUNT} JPG/PNG/WEBP, max 5 MB each)
            </span>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-nm border border-dashed border-primary/50 bg-primary-light/50 text-sm font-medium text-primary cursor-pointer hover:bg-primary-light transition-colors">
              <ImagePlus className="w-4 h-4" />
              <span>Upload Photos ({images.length}/{MAX_IMAGE_COUNT})</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {imageError && <p className="mt-1.5 text-xs font-medium text-danger">{imageError}</p>}

            {imagePreviews.length > 0 && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3">
                {imagePreviews.map((src, index) => (
                  <div key={src} className="relative group rounded-nm overflow-hidden border border-border bg-background">
                    <img
                      src={src}
                      alt={`Problem upload ${index + 1}`}
                      className="w-full h-24 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      aria-label="Remove image"
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-secondary/80 text-white hover:bg-danger transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card title="4. Service Location" subtitle="Where should the service provider arrive?">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Input
              label="Street Address / Locality"
              placeholder="House/Shop no, Street, Area..."
              value={values.address}
              onChange={(e) => handleFieldChange('address', e.target.value)}
              leftIcon={<MapPin className="w-4 h-4" />}
              error={errors.address}
              required
            />
          </div>
          <Input
            label="Landmark"
            placeholder="Near bus stand, temple, petrol bunk..."
            value={values.landmark}
            onChange={(e) => handleFieldChange('landmark', e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="City / Town"
              placeholder="Coimbatore"
              value={values.city}
              onChange={(e) => handleFieldChange('city', e.target.value)}
            />
            <Input
              label="PIN Code"
              placeholder="641004"
              value={values.pincode}
              onChange={(e) => handleFieldChange('pincode', e.target.value)}
            />
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="submit" variant="primary" size="lg" loading={submitting}>
          {isEmergency && values.broadcastEmergency
            ? 'Send Emergency Request'
            : 'Submit Booking Request'}
        </Button>
      </div>
    </form>
  );
}

export default BookingForm;
