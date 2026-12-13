import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../../../components/layouts/AuthLayout.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import { useAuth } from '../../auth/context/AuthContext.jsx';

function AdminLoginPage() {
  const { login, logout, isAuthenticated, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isLoading && isAuthenticated && user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await login({
        identifier: email.trim(),
        password,
      });
      const loggedInRole = result?.data?.user?.role;
      if (loggedInRole !== 'admin') {
        await logout();
        setError('This portal is restricted to platform administrators.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(
        err?.message || 'Unable to sign in. Please verify your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Administrator Sign In"
      subtitle="Monitor users, providers, bookings, and platform activity."
      footer={
        <p>
          Customer or provider?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline nm-focus-ring rounded"
          >
            Go to standard sign in
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <Input
          id="admin-login-email"
          type="email"
          label="Admin Email Address"
          placeholder="admin@nearmate.app"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={submitting}
          required
        />
        <Input
          id="admin-login-password"
          type="password"
          label="Password"
          placeholder="Enter administrator password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={submitting}
          required
        />
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" fullWidth loading={submitting}>
          Sign In as Admin
        </Button>
      </form>
    </AuthLayout>
  );
}

export default AdminLoginPage;
