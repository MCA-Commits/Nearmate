import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../../components/layouts/AuthLayout.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import AuthFormHeader from '../components/AuthFormHeader.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  splitFullName,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validateIndianMobile,
  validatePassword,
} from '../utils/validation.js';

/**
 * NearMate Service Provider Registration & Onboarding Page (Module 1 + Module 2).
 * Route: /register/provider
 */
function RegisterProvider() {
  const navigate = useNavigate();
  const { registerProvider } = useAuth();

  const [formValues, setFormValues] = useState({
    fullName: '',
    email: '',
    mobile: '',
    providerType: 'individual',
    businessName: '',
    address: '',
    city: '',
    pinCode: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    const value = field === 'acceptTerms' ? event.target.checked : event.target.value;
    setFormValues((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (status) {
      setStatus(null);
    }
  };

  const validateForm = () => {
    const nextErrors = {
      fullName: validateFullName(formValues.fullName),
      email: validateEmail(formValues.email),
      mobile: validateIndianMobile(formValues.mobile),
      businessName:
        formValues.providerType === 'business' && formValues.businessName.trim().length < 2
          ? 'Business name is required for business accounts (min 2 characters).'
          : '',
      address:
        formValues.address.trim().length < 5
          ? 'Service or shop address is required (min 5 characters).'
          : '',
      city:
        formValues.city.trim().length < 2
          ? 'City is required.'
          : '',
      pinCode: /^\d{6}$/.test(formValues.pinCode.trim())
        ? ''
        : 'Enter a valid 6-digit PIN code.',
      password: validatePassword(formValues.password, { minLength: 8 }),
      confirmPassword: validateConfirmPassword(formValues.password, formValues.confirmPassword),
      acceptTerms: formValues.acceptTerms
        ? ''
        : 'You must accept the Terms and Conditions to register.',
    };
    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setStatus(null);

    if (!validateForm()) {
      return;
    }

    const { firstName, lastName } = splitFullName(formValues.fullName);

    setIsSubmitting(true);
    try {
      await registerProvider({
        firstName,
        lastName,
        email: formValues.email.trim(),
        mobile: formValues.mobile.replace(/[\s-]/g, ''),
        providerType: formValues.providerType,
        businessName: formValues.businessName.trim(),
        address: formValues.address.trim(),
        city: formValues.city.trim(),
        pinCode: formValues.pinCode.trim(),
        password: formValues.password,
        confirmPassword: formValues.confirmPassword,
      });
      navigate('/provider/dashboard', { replace: true });
    } catch (err) {
      if (Array.isArray(err?.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((item) => {
          if (item.field === 'firstName' || item.field === 'lastName') {
            mapped.fullName = item.message;
          } else if (item.field) {
            mapped[item.field] = item.message;
          }
        });
        setErrors((prev) => ({ ...prev, ...mapped }));
      }
      setStatus({
        type: 'error',
        title: err?.status === 409 ? 'Account Already Exists' : 'Provider Registration Failed',
        message: err?.message || 'Unable to complete provider registration.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Become a NearMate Provider"
      subtitle="Register your individual or business service profile."
      maxWidth="max-w-lg"
      footer={
        <div className="space-y-1.5">
          <p>
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline nm-focus-ring rounded">
              Sign In
            </Link>
          </p>
          <p>
            Looking for local services?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline nm-focus-ring rounded">
              Register as a Customer
            </Link>
          </p>
        </div>
      }
    >
      <AuthFormHeader badge="Service Provider Onboarding" status={status} />

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-text-primary">
            Provider Type
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'individual', label: 'Individual Worker' },
              { id: 'business', label: 'Registered Business' },
            ].map((option) => {
              const active = formValues.providerType === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    setFormValues((prev) => ({ ...prev, providerType: option.id }))
                  }
                  className={[
                    'px-3 py-2 rounded-nm text-sm font-medium border transition-colors nm-focus-ring',
                    active
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface text-text-secondary border-border hover:text-text-primary',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <Input
          id="prov-full-name"
          name="fullName"
          label="Owner / Worker Full Name"
          placeholder="e.g., Karthik Raja"
          value={formValues.fullName}
          onChange={handleChange('fullName')}
          error={errors.fullName}
          disabled={isSubmitting}
          required
        />

        {formValues.providerType === 'business' && (
          <Input
            id="prov-business-name"
            name="businessName"
            label="Business / Shop Name"
            placeholder="e.g., Sri Murugan Bike Care"
            value={formValues.businessName}
            onChange={handleChange('businessName')}
            error={errors.businessName}
            disabled={isSubmitting}
            required
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="prov-email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="provider@example.com"
            value={formValues.email}
            onChange={handleChange('email')}
            error={errors.email}
            disabled={isSubmitting}
            required
          />
          <Input
            id="prov-mobile"
            name="mobile"
            type="tel"
            label="Mobile Number"
            placeholder="9876543210"
            inputMode="numeric"
            maxLength={12}
            value={formValues.mobile}
            onChange={handleChange('mobile')}
            error={errors.mobile}
            disabled={isSubmitting}
            required
          />
        </div>

        <Input
          id="prov-address"
          name="address"
          label="Service / Shop Address"
          placeholder="Street, Area, Locality"
          value={formValues.address}
          onChange={handleChange('address')}
          error={errors.address}
          disabled={isSubmitting}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="prov-city"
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
            id="prov-pincode"
            name="pinCode"
            label="PIN Code"
            placeholder="641001"
            inputMode="numeric"
            maxLength={6}
            value={formValues.pinCode}
            onChange={handleChange('pinCode')}
            error={errors.pinCode}
            disabled={isSubmitting}
            required
          />
        </div>

        <div>
          <Input
            id="prov-password"
            name="password"
            type="password"
            label="Password"
            placeholder="Minimum 8 characters"
            value={formValues.password}
            onChange={handleChange('password')}
            error={errors.password}
            disabled={isSubmitting}
            required
          />
          <PasswordStrength password={formValues.password} />
        </div>

        <Input
          id="prov-confirm-password"
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          placeholder="Re-enter your password"
          value={formValues.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={errors.confirmPassword}
          disabled={isSubmitting}
          required
        />

        <div>
          <label
            htmlFor="prov-accept-terms"
            className="flex items-start gap-2.5 text-sm text-text-secondary cursor-pointer select-none"
          >
            <input
              id="prov-accept-terms"
              name="acceptTerms"
              type="checkbox"
              checked={formValues.acceptTerms}
              onChange={handleChange('acceptTerms')}
              disabled={isSubmitting}
              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary/30 shrink-0"
            />
            <span>
              I agree to the NearMate Provider Terms and Verification Policy.
              <span className="text-danger ml-1" aria-hidden="true">*</span>
            </span>
          </label>
          {errors.acceptTerms && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.acceptTerms}
            </p>
          )}
        </div>

        <div className="pt-2">
          <Button type="submit" variant="primary" size="lg" fullWidth loading={isSubmitting}>
            {isSubmitting ? 'Creating Provider Account...' : 'Create Provider Account'}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}

export default RegisterProvider;
