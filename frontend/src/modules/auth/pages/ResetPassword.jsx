import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AuthLayout from '../../../components/layouts/AuthLayout.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import AuthFormHeader from '../components/AuthFormHeader.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';
import authService from '../services/authService.js';
import { validateConfirmPassword, validatePassword } from '../utils/validation.js';

/**
 * NearMate Reset Password Page (Module 1).
 * Connects to POST /api/v1/auth/reset-password using ?token= from URL query parameters.
 */
function ResetPassword() {
  const [searchParams] = useSearchParams();
  const resetToken = (searchParams.get('token') || '').trim();

  const [formValues, setFormValues] = useState({
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetComplete, setIsResetComplete] = useState(false);

  const handleChange = (field) => (event) => {
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (status) {
      setStatus(null);
    }
  };

  const validateForm = () => {
    const nextErrors = {
      password: validatePassword(formValues.password, {
        minLength: 8,
        label: 'New Password',
      }),
      confirmPassword: validateConfirmPassword(formValues.password, formValues.confirmPassword),
    };
    setErrors(nextErrors);
    return !nextErrors.password && !nextErrors.confirmPassword;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setStatus(null);

    if (!resetToken) {
      setStatus({
        type: 'error',
        title: 'Missing Reset Token',
        message:
          'A valid password reset token is required in the URL (e.g., ?token=...). Please request a new reset link.',
      });
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authService.resetPassword({
        token: resetToken,
        newPassword: formValues.password,
        confirmPassword: formValues.confirmPassword,
      });
      setIsResetComplete(true);
      setFormValues({ password: '', confirmPassword: '' });
      setStatus({
        type: 'success',
        title: 'Password Reset Successful',
        message:
          result?.message ||
          'Password reset successful. Please log in with your new password.',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        title: 'Password Reset Failed',
        message: err?.message || 'Unable to reset password.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStatus =
    status ||
    (!resetToken
      ? {
          type: 'warning',
          title: 'Reset Token Not Found',
          message:
            'No reset token was detected in the URL query parameters. Open this page with ?token=your-token or request a new link.',
        }
      : null);

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Choose a strong new password for your NearMate account."
      footer={
        <p>
          Return to{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline nm-focus-ring rounded">
            Sign In
          </Link>
        </p>
      }
    >
      <AuthFormHeader badge="Password Reset" status={activeStatus} />

      {isResetComplete ? (
        <div className="pt-2">
          <Link to="/login" className="block no-underline">
            <Button type="button" variant="primary" size="lg" fullWidth>
              Proceed to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <Input
              id="reset-password"
              name="password"
              type="password"
              label="New Password"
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
            id="reset-confirm-password"
            name="confirmPassword"
            type="password"
            label="Confirm New Password"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            value={formValues.confirmPassword}
            onChange={handleChange('confirmPassword')}
            error={errors.confirmPassword}
            disabled={isSubmitting}
            required
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
            >
              {isSubmitting ? 'Updating Password...' : 'Reset Password'}
            </Button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}

export default ResetPassword;
