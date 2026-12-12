import { useEffect, useState } from 'react';
import Modal from '../../../../components/common/Modal.jsx';
import Input from '../../../../components/common/Input.jsx';
import Button from '../../../../components/common/Button.jsx';
import { validateAddressForm } from '../utils/addressValidation.js';

const ADDRESS_TYPES = ['Home', 'Work', 'Other'];

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  landmark: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  addressType: 'Home',
  isDefault: false,
};

/**
 * Reusable Add / Edit Address modal form using shared NearMate components.
 */
function AddressFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialAddress = null,
  isSubmitting = false,
}) {
  const isEditMode = Boolean(initialAddress?.id);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialAddress) {
      setFormValues({
        fullName: initialAddress.fullName || '',
        phone: initialAddress.phone || '',
        addressLine1: initialAddress.addressLine1 || '',
        addressLine2: initialAddress.addressLine2 || '',
        landmark: initialAddress.landmark || '',
        city: initialAddress.city || '',
        state: initialAddress.state || '',
        postalCode: initialAddress.postalCode || '',
        country: initialAddress.country || 'India',
        addressType: initialAddress.addressType || 'Home',
        isDefault: Boolean(initialAddress.isDefault),
      });
    } else {
      setFormValues(EMPTY_FORM);
    }
    setErrors({});
    setSubmitError('');
  }, [isOpen, initialAddress]);

  const handleChange = (field) => (event) => {
    const value = field === 'isDefault' ? event.target.checked : event.target.value;
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setSubmitError('');

    const { errors: nextErrors, isValid } = validateAddressForm(formValues);
    setErrors(nextErrors);
    if (!isValid) {
      return;
    }

    try {
      await onSubmit({
        fullName: formValues.fullName.trim(),
        phone: formValues.phone.replace(/[\s-]/g, '').trim(),
        addressLine1: formValues.addressLine1.trim(),
        addressLine2: formValues.addressLine2.trim(),
        landmark: formValues.landmark.trim(),
        city: formValues.city.trim(),
        state: formValues.state.trim(),
        postalCode: formValues.postalCode.trim(),
        country: formValues.country.trim(),
        addressType: formValues.addressType,
        isDefault: formValues.isDefault,
      });
    } catch (err) {
      if (Array.isArray(err?.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setErrors((prev) => ({ ...prev, ...mapped }));
      }
      setSubmitError(err?.message || 'Unable to save address.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? undefined : onClose}
      title={isEditMode ? 'Edit Address' : 'Add New Address'}
      description={
        isEditMode
          ? 'Update your saved service or delivery address details.'
          : 'Save a new address for faster service bookings.'
      }
      size="lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="customer-address-form"
            variant="primary"
            loading={isSubmitting}
          >
            {isSubmitting
              ? 'Saving...'
              : isEditMode
                ? 'Save Changes'
                : 'Add Address'}
          </Button>
        </>
      }
    >
      {submitError && (
        <div
          role="alert"
          className="mb-4 rounded-nm border border-danger/30 bg-danger-light px-3.5 py-2.5 text-sm text-danger"
        >
          {submitError}
        </div>
      )}

      <form
        id="customer-address-form"
        onSubmit={handleFormSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="addr-full-name"
            name="fullName"
            label="Full Name"
            placeholder="e.g., Arjun Kumar"
            value={formValues.fullName}
            onChange={handleChange('fullName')}
            error={errors.fullName}
            disabled={isSubmitting}
            required
          />

          <Input
            id="addr-phone"
            name="phone"
            type="tel"
            label="Phone Number"
            placeholder="9876543210"
            inputMode="numeric"
            maxLength={12}
            value={formValues.phone}
            onChange={handleChange('phone')}
            error={errors.phone}
            disabled={isSubmitting}
            required
          />
        </div>

        <Input
          id="addr-line1"
          name="addressLine1"
          label="Address Line 1"
          placeholder="House / Flat No., Building, Street"
          value={formValues.addressLine1}
          onChange={handleChange('addressLine1')}
          error={errors.addressLine1}
          disabled={isSubmitting}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="addr-line2"
            name="addressLine2"
            label="Address Line 2 (Optional)"
            placeholder="Area, Colony, Sector"
            value={formValues.addressLine2}
            onChange={handleChange('addressLine2')}
            error={errors.addressLine2}
            disabled={isSubmitting}
          />

          <Input
            id="addr-landmark"
            name="landmark"
            label="Landmark (Optional)"
            placeholder="Near Bus Stand / Park"
            value={formValues.landmark}
            onChange={handleChange('landmark')}
            error={errors.landmark}
            disabled={isSubmitting}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="addr-city"
            name="city"
            label="City"
            placeholder="Coimbatore"
            value={formValues.city}
            onChange={handleChange('city')}
            error={errors.city}
            disabled={isSubmitting}
            required
          />

          <Input
            id="addr-state"
            name="state"
            label="State"
            placeholder="Tamil Nadu"
            value={formValues.state}
            onChange={handleChange('state')}
            error={errors.state}
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="addr-postal-code"
            name="postalCode"
            label="Postal Code (PIN)"
            placeholder="641001"
            inputMode="numeric"
            maxLength={6}
            value={formValues.postalCode}
            onChange={handleChange('postalCode')}
            error={errors.postalCode}
            disabled={isSubmitting}
            required
          />

          <Input
            id="addr-country"
            name="country"
            label="Country"
            placeholder="India"
            value={formValues.country}
            onChange={handleChange('country')}
            error={errors.country}
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-text-primary">
            Address Type
          </span>
          <div className="flex flex-wrap gap-2">
            {ADDRESS_TYPES.map((typeOption) => {
              const isSelected = formValues.addressType === typeOption;
              return (
                <button
                  key={typeOption}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    setFormValues((prev) => ({ ...prev, addressType: typeOption }))
                  }
                  className={[
                    'px-3.5 py-1.5 rounded-nm text-sm font-medium border transition-colors nm-focus-ring',
                    isSelected
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface text-text-secondary border-border hover:text-text-primary',
                  ].join(' ')}
                >
                  {typeOption}
                </button>
              );
            })}
          </div>
        </div>

        <label
          htmlFor="addr-is-default"
          className="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer select-none pt-1"
        >
          <input
            id="addr-is-default"
            name="isDefault"
            type="checkbox"
            checked={formValues.isDefault}
            onChange={handleChange('isDefault')}
            disabled={isSubmitting}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30"
          />
          <span>Set as default address</span>
        </label>
      </form>
    </Modal>
  );
}

export default AddressFormModal;
