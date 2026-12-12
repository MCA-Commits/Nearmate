import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../../components/layouts/AuthLayout.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import AuthFormHeader from '../components/AuthFormHeader.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';
import SocialLoginPlaceholder from '../components/SocialLoginPlaceholder.jsx';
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
 * NearMate Customer Registration Page (Module 1).
 * Connects to POST /api/v1/auth/register via AuthContext.
 */
function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formValues, setFormValues] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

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
      password: validatePassword(formValues.password, { minLength: 8 }),
      confirmPassword: validateConfirmPassword(formValues.password, formValues.confirmPassword),
      acceptTerms: formValues.acceptTerms
        ? ''
        : 'You must accept the Terms and Conditions to create an account.',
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
      await register({
        firstName,
        lastName,
        email: formValues.email.trim(),
        mobile: formValues.mobile.replace(/[\s-]/g, ''),
        password: formValues.password,
        confirmPassword: formValues.confirmPassword,
      });
      navigate('/customer/dashboard', { replace: true });
    } catch (err) {
      if (Array.isArray(err?.errors) && err.errors.length > 0) {
        const mappedFieldErrors = {};
        err.errors.forEach((item) => {
          if (item.field === 'firstName' || item.field === 'lastName') {
            mappedFieldErrors.fullName = item.message;
          } else if (item.field) {
            mappedFieldErrors[item.field] = item.message;
          }
        });
        setErrors((prev) => ({ ...prev, ...mappedFieldErrors }));
      }

      setStatus({
        type: 'error',
        title: err?.status === 409 ? 'Account Already Exists' : 'Registration Failed',
        message: err?.message || 'An unexpected error occurred during registration.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join NearMate to discover and book trusted local services."
      maxWidth="max-w-lg"
      footer={
        <div className="space-y-1.5">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline nm-focus-ring rounded">
              Sign In
            </Link>
          </p>
          <p>
            Are you a service professional?{' '}
            <Link to="/register/provider" className="font-semibold text-primary hover:underline nm-focus-ring rounded">
              Register as a Provider
            </Link>
          </p>
        </div>
      }
    >
      <AuthFormHeader badge="Customer Registration" status={status} />

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <Input
          id="register-full-name"
          name="fullName"
          type="text"
          label="Full Name"
          placeholder="e.g., Arjun Kumar"
          autoComplete="name"
          value={formValues.fullName}
          onChange={handleChange('fullName')}
          error={errors.fullName}
          disabled={isSubmitting}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="register-email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            autoComplete="email"
            value={formValues.email}
            onChange={handleChange('email')}
            error={errors.email}
            disabled={isSubmitting}
            required
          />

          <Input
            id="register-mobile"
            name="mobile"
            type="tel"
            label="Mobile Number"
            placeholder="9876543210"
            autoComplete="tel"
            inputMode="numeric"
            maxLength={12}
            helperText="10-digit Indian mobile number"
            value={formValues.mobile}
            onChange={handleChange('mobile')}
            error={errors.mobile}
            disabled={isSubmitting}
            required
          />
        </div>

        <div>
          <Input
            id="register-password"
            name="password"
            type="password"
            label="Password"
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            value={formValues.password}
            onChange={handleChange('password')}
            error={errors.password}
            disabled={isSubmitting}
            required
          />
          <PasswordStrength password={formValues.password} />
        </div>

        <Input
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={formValues.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={errors.confirmPassword}
          disabled={isSubmitting}
          required
        />

        <div>
          <label
            htmlFor="register-accept-terms"
            className="flex items-start gap-2.5 text-sm text-text-secondary cursor-pointer select-none"
          >
            <input
              id="register-accept-terms"
              name="acceptTerms"
              type="checkbox"
              checked={formValues.acceptTerms}
              onChange={handleChange('acceptTerms')}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.acceptTerms)}
              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary/30 shrink-0"
            />
            <span>
              I agree to the{' '}
              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="font-medium text-primary hover:underline nm-focus-ring rounded"
              >
                Terms and Conditions
              </button>
              <span className="text-danger ml-1" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          {errors.acceptTerms && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.acceptTerms}
            </p>
          )}
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </Button>
        </div>
      </form>

      <SocialLoginPlaceholder actionLabel="Sign up with Google" />

      <Modal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        title="NearMate Terms & Conditions"
        description="Summary of customer account terms for NearMate."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsTermsOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setFormValues((prev) => ({ ...prev, acceptTerms: true }));
                setErrors((prev) => ({ ...prev, acceptTerms: '' }));
                setIsTermsOpen(false);
              }}
            >
              Accept &amp; Continue
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-text-secondary leading-relaxed">
          <p>
            By creating a NearMate customer account, you agree to provide accurate contact information
            so nearby service providers can coordinate your bookings reliably.
          </p>
          <p>
            You are responsible for keeping your login credentials confidential and notifying support
            if you suspect unauthorized account activity.
          </p>
        </div>
      </Modal>
    </AuthLayout>
  );
}

export default Register;
