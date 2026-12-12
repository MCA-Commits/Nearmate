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
    setStatus(null);

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.forgotPassword({ email: email.trim() });
    } catch (err) {
      setStatus({
        type: err?.isBackendPending ? 'warning' : 'error',
        title: err?.isBackendPending
          ? 'Email Service & Backend Not Connected'
          : 'Unable to Process Request',
        message: err?.isBackendPending
          ? `Your email (${email.trim()}) passed validation, but no reset email was sent because the NearMate backend and email service are not connected yet.`
          : err?.message || 'Unable to submit password reset request.',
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
