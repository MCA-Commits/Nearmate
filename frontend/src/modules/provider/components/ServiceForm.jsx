import { useId, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Input from '../../../components/common/Input.jsx';
import {
  MAX_SERVICE_IMAGES,
  PRICE_UNIT_OPTIONS,
  SERVICE_CATEGORIES,
} from '../constants/providerConstants.js';
import { uploadProviderFile } from '../services/providerApi.js';
import {
  isSafeMediaUrl,
  validateFileSelection,
  validateServiceForm,
} from '../utils/validation.js';

function ServiceForm({
  initialValues = {},
  categories = SERVICE_CATEGORIES,
  submitLabel = 'Save Service',
  submitting = false,
  serverError = '',
  onSubmit,
  onCancel,
}) {
  const categoryId = useId();
  const unitId = useId();
  const descriptionId = useId();
  const imageInputId = useId();

  const availableCategories =
    Array.isArray(categories) && categories.length > 0 ? categories : SERVICE_CATEGORIES;

  const [form, setForm] = useState({
    serviceName: initialValues.serviceName || '',
    category: initialValues.category || availableCategories[0],
    description: initialValues.description || '',
    startingPrice:
      initialValues.startingPrice !== undefined ? String(initialValues.startingPrice) : '',
    priceUnit: initialValues.priceUnit || 'per_visit',
    isActive: initialValues.isActive !== undefined ? Boolean(initialValues.isActive) : true,
    images: Array.isArray(initialValues.images) ? initialValues.images : [],
  });

  const [errors, setErrors] = useState({});
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageError, setImageError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleAddImageUrl = () => {
    setImageError('');
    if (form.images.length >= MAX_SERVICE_IMAGES) {
      setImageError(`You can attach up to ${MAX_SERVICE_IMAGES} service images.`);
      return;
    }
    if (!isSafeMediaUrl(imageUrlInput)) {
      setImageError('Enter a valid http(s) image URL.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        { url: imageUrlInput.trim(), caption: '', mimeType: 'image/jpeg', size: 0 },
      ],
    }));
    setImageUrlInput('');
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImageError('');
    if (form.images.length >= MAX_SERVICE_IMAGES) {
      setImageError(`You can attach up to ${MAX_SERVICE_IMAGES} service images.`);
      return;
    }

    const fileError = validateFileSelection(file, 'image');
    if (fileError) {
      setImageError(fileError);
      return;
    }

    setUploadingImage(true);
    try {
      const uploaded = await uploadProviderFile(file, 'service');
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, uploaded],
      }));
    } catch (err) {
      setImageError(
        err?.message ||
          'Cloud upload is unavailable right now. You can paste a hosted image URL below.'
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateServiceForm(form, availableCategories);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    await onSubmit({
      serviceName: form.serviceName.trim(),
      category: form.category,
      description: form.description.trim(),
      startingPrice: Number(form.startingPrice),
      priceUnit: form.priceUnit,
      isActive: Boolean(form.isActive),
      images: form.images,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {serverError && (
        <div
          role="alert"
          className="rounded-nm border border-danger/30 bg-danger-light px-4 py-3 text-sm text-danger font-medium"
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Service Name"
          placeholder="e.g., Bike Engine Tune-Up & Oil Change"
          value={form.serviceName}
          onChange={(e) => handleFieldChange('serviceName', e.target.value)}
          error={errors.serviceName}
          required
        />

        <div>
          <label
            htmlFor={categoryId}
            className="block text-sm font-medium text-text-primary mb-1.5"
          >
            Category
            <span className="text-danger ml-1" aria-hidden="true">
              *
            </span>
          </label>
          <select
            id={categoryId}
            value={form.category}
            onChange={(e) => handleFieldChange('category', e.target.value)}
            aria-invalid={Boolean(errors.category)}
            className={[
              'w-full h-10 rounded-nm bg-surface text-sm text-text-primary px-3.5 border transition-colors',
              'focus:outline-none focus:ring-2',
              errors.category
                ? 'border-danger focus:border-danger focus:ring-danger/20'
                : 'border-border focus:border-primary focus:ring-primary/20',
            ].join(' ')}
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.category}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          type="number"
          min="0"
          step="1"
          label="Starting Price (INR)"
          placeholder="e.g., 350"
          value={form.startingPrice}
          onChange={(e) => handleFieldChange('startingPrice', e.target.value)}
          error={errors.startingPrice}
          required
        />

        <div>
          <label
            htmlFor={unitId}
            className="block text-sm font-medium text-text-primary mb-1.5"
          >
            Price Unit
            <span className="text-danger ml-1" aria-hidden="true">
              *
            </span>
          </label>
          <select
            id={unitId}
            value={form.priceUnit}
            onChange={(e) => handleFieldChange('priceUnit', e.target.value)}
            aria-invalid={Boolean(errors.priceUnit)}
            className="w-full h-10 rounded-nm bg-surface text-sm text-text-primary px-3.5 border border-border focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/20"
          >
            {PRICE_UNIT_OPTIONS.map((unit) => (
              <option key={unit.value} value={unit.value}>
                {unit.label}
              </option>
            ))}
          </select>
          {errors.priceUnit && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.priceUnit}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor={descriptionId}
          className="block text-sm font-medium text-text-primary mb-1.5"
        >
          Service Description
          <span className="text-danger ml-1" aria-hidden="true">
            *
          </span>
        </label>
        <textarea
          id={descriptionId}
          rows={4}
          value={form.description}
          onChange={(e) => handleFieldChange('description', e.target.value)}
          placeholder="Describe what is included, typical turnaround time, and any spare parts or inspection details."
          aria-invalid={Boolean(errors.description)}
          className={[
            'w-full rounded-nm bg-surface text-sm text-text-primary px-3.5 py-2.5 border transition-colors',
            'placeholder:text-slate-400 focus:outline-none focus:ring-2',
            errors.description
              ? 'border-danger focus:border-danger focus:ring-danger/20'
              : 'border-border focus:border-primary focus:ring-primary/20',
          ].join(' ')}
        />
        {errors.description && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
            {errors.description}
          </p>
        )}
      </div>

      <div className="space-y-3 pt-2 border-t border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-text-primary">
              Service Photographs ({form.images.length}/{MAX_SERVICE_IMAGES})
            </p>
            <p className="text-xs text-text-secondary">
              Upload JPG, PNG, or WEBP files (max 5 MB each) or attach hosted image URLs.
            </p>
          </div>
          <label
            htmlFor={imageInputId}
            className="inline-flex items-center justify-center h-9 px-3.5 rounded-nm text-sm font-medium bg-surface text-text-primary border border-border hover:bg-background cursor-pointer nm-focus-ring shrink-0"
          >
            {uploadingImage ? 'Uploading...' : 'Upload Photo'}
          </label>
          <input
            id={imageInputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileUpload}
            disabled={uploadingImage}
            className="sr-only"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="https://example.com/completed-work.jpg"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleAddImageUrl}
            className="shrink-0"
          >
            Add Image URL
          </Button>
        </div>

        {imageError && (
          <p role="alert" className="text-xs font-medium text-danger">
            {imageError}
          </p>
        )}

        {form.images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {form.images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="relative group rounded-nm border border-border overflow-hidden bg-background"
              >
                <img
                  src={img.url}
                  alt={img.caption || `Service preview ${idx + 1}`}
                  className="w-full h-24 object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-secondary/85 text-white text-xs font-medium hover:bg-danger transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <label className="flex items-center gap-2.5 text-sm text-text-primary cursor-pointer select-none">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) => handleFieldChange('isActive', e.target.checked)}
          className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
        />
        <span>Service is active and visible to nearby customers</span>
      </label>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-border">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default ServiceForm;
