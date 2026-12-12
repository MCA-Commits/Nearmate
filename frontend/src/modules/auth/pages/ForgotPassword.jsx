import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../../components/layouts/AuthLayout.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import AuthFormHeader from '../components/AuthFormHeader.jsx';
import authService from '../services/authService.js';
import { validateEmail } from '../utils/validation.js';

/**
 * NearMate Forgot Password Page (Module 1).
 * Connects to POST /api/v1/auth/forgot-password.
 */
function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setEmail(event.target.value);
    if (error) {
      setError('');
    }
    if (status) {
      setStatus(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setStatus(null);

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authService.forgotPassword({ email: email.trim() });
      setStatus({
        type: 'success',
        title: 'Request Submitted',
        message:
          result?.message ||
          'If an account exists with this email, password reset instructions will be sent.',
      });
    } catch (err) {
      setStatus({
        type: err?.status === 503 ? 'warning' : 'error',
        title: err?.status === 503 ? 'Email Service Unavailable' : 'Unable to Process Request',
        message: err?.message || 'Unable to submit password reset request.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your registered email address to request a password reset link."
      footer={
        <p>
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline nm-focus-ring rounded">
            Back to Sign In
          </Link>
        </p>
      }
    >
      <AuthFormHeader badge="Password Recovery" status={status} />

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <Input
          id="forgot-email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="you@example.com"
          autoComplete="email"
          helperText="Enter the email associated with your NearMate account."
          value={email}
          onChange={handleChange}
          error={error}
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
            {isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;
