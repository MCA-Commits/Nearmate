import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Button from '../../components/common/Button.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import RegisterProvider from './pages/RegisterProvider.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import CustomerDashboard from './customer/pages/CustomerDashboard.jsx';
import CustomerProfile from './customer/pages/CustomerProfile.jsx';
import EditCustomerProfile from './customer/pages/EditCustomerProfile.jsx';
import AccountSettings from './customer/pages/AccountSettings.jsx';
import ChangePassword from './customer/pages/ChangePassword.jsx';
import CustomerAddresses from './customer/pages/CustomerAddresses.jsx';
import CustomerBookings from './customer/pages/CustomerBookings.jsx';
import ProviderWorkspace from '../provider/ProviderWorkspace.jsx';
import { PROVIDER_PAGES } from '../provider/constants/providerConstants.js';
import { ServiceDiscovery } from '../discovery';
import {
  AdminBookingsPage,
  AdminCategoriesPage,
  AdminComplaintsPage,
  AdminDashboardPage,
  AdminLoginPage,
  AdminProvidersPage,
  AdminReportsPage,
  AdminUsersPage,
} from '../admin';

function ProviderRouteShell({ initialPage }) {
  const navigate = useNavigate();
  const { serviceId } = useParams();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <ProviderWorkspace
      key={`${initialPage}-${serviceId || ''}`}
      initialPage={initialPage}
      initialServiceId={serviceId || null}
      navbarRightContent={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
            {user?.email || 'Provider'}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            loading={isLoggingOut}
          >
            Sign Out
          </Button>
        </div>
      }
    />
  );
}

/**
 * Module-owned routing component for NearMate (Module 1 + Module 2).
 * Wraps routes in AuthProvider and enforces role-based ProtectedRoute guards.
 */
function AuthModule() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/provider" element={<RegisterProvider />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Customer routes */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/discover"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <ServiceDiscovery />
            </ProtectedRoute>
          }
        />
        <Route
          path="/discover"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <ServiceDiscovery />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/profile/edit"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <EditCustomerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/settings"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <AccountSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/settings/change-password"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <ChangePassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/addresses"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerAddresses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/bookings"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerBookings />
            </ProtectedRoute>
          }
        />

        {/* Service Provider routes (Module 2) */}
        <Route
          path="/provider/dashboard"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderRouteShell initialPage={PROVIDER_PAGES.DASHBOARD} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/profile"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderRouteShell initialPage={PROVIDER_PAGES.PROFILE} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/services"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderRouteShell initialPage={PROVIDER_PAGES.SERVICES} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/services/add"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderRouteShell initialPage={PROVIDER_PAGES.ADD_SERVICE} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/services/edit/:serviceId"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderRouteShell initialPage={PROVIDER_PAGES.EDIT_SERVICE} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/availability"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderRouteShell initialPage={PROVIDER_PAGES.AVAILABILITY} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/verification"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderRouteShell initialPage={PROVIDER_PAGES.VERIFICATION} />
            </ProtectedRoute>
          }
        />

        {/* Admin routes (Module 5) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login">
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login">
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/providers"
          element={
            <ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login">
              <AdminProvidersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login">
              <AdminCategoriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login">
              <AdminBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login">
              <AdminComplaintsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login">
              <AdminReportsPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default AuthModule;
