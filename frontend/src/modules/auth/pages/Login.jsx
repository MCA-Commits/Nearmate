import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../../../components/layouts/AuthLayout.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import AuthFormHeader from '../components/AuthFormHeader.jsx';
import SocialLoginPlaceholder from '../components/SocialLoginPlaceholder.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validateIdentifier, validatePassword } from '../utils/validation.js';

/**
 * NearMate Customer Login Page (Module 1).
 * Connects to POST /api/v1/auth/login via AuthContext.
 */
function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formValues, setFormValues] = useState({
    identifier: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(() =>
    location.state?.passwordChangedMessage
      ? {
          type: 'success',
          title: 'Password Updated',
          message: location.state.passwordChangedMessage,
        }
      : null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    const value = field === 'rememberMe' ? event.target.checked : event.target.value;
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
      identifier: validateIdentifier(formValues.identifier),
      password: validatePassword(formValues.password, { requiredOnly: true }),
    };
    setErrors(nextErrors);
    return !nextErrors.identifier && !nextErrors.password;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setStatus(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await login({
        identifier: formValues.identifier.trim(),
        password: formValues.password,
      });
      const userRole = result?.data?.user?.role;
      const defaultDest =
        userRole === 'admin'
          ? '/admin'
          : userRole === 'provider'
            ? '/provider/dashboard'
            : '/customer/dashboard';
      const fromPath = location.state?.from?.pathname;
      const isFromCompatible =
        fromPath &&
        ((userRole === 'admin' && fromPath.startsWith('/admin')) ||
          (userRole === 'provider' && fromPath.startsWith('/provider')) ||
          (userRole === 'customer' && fromPath.startsWith('/customer')));
      navigate(isFromCompatible ? fromPath : defaultDest, { replace: true });
    } catch (err) {
      setStatus({
        type: 'error',
        title: 'Unable to Sign In',
        message: err?.message || 'An unexpected error occurred while signing in.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back!"
      subtitle="Sign in to discover nearby services."
      footer={
        <div className="space-y-1">
          <p>
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline nm-focus-ring rounded">
              Create an Account
            </Link>
          </p>
          <p className="text-xs">
            Platform administrator?{' '}
            <Link to="/admin/login" className="font-semibold text-primary hover:underline nm-focus-ring rounded">
              Admin Sign In
            </Link>
          </p>
        </div>
      }
    >
      <AuthFormHeader badge="Customer Sign In" status={status} />

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <Input
          id="login-identifier"
          name="identifier"
          type="text"
          label="Email or Mobile Number"
          placeholder="you@example.com or 9876543210"
          autoComplete="username"
          value={formValues.identifier}
          onChange={handleChange('identifier')}
          error={errors.identifier}
          disabled={isSubmitting}
          required
        />

        <Input
          id="login-password"
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={formValues.password}
          onChange={handleChange('password')}
          error={errors.password}
          disabled={isSubmitting}
          required
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label
            htmlFor="login-remember-me"
            className="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer select-none"
          >
            <input
              id="login-remember-me"
              name="rememberMe"
              type="checkbox"
              checked={formValues.rememberMe}
              onChange={handleChange('rememberMe')}
              disabled={isSubmitting}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30"
            />
            <span>Remember me</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-sm font-medium text-primary hover:underline nm-focus-ring rounded"
          >
            Forgot password?
          </Link>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </Button>
        </div>
      </form>

      <SocialLoginPlaceholder actionLabel="Sign in with Google" />
    </AuthLayout>
  );
}

export default Login;
