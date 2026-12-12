import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import CustomerDashboard from './customer/pages/CustomerDashboard.jsx';
import CustomerProfile from './customer/pages/CustomerProfile.jsx';
import EditCustomerProfile from './customer/pages/EditCustomerProfile.jsx';
import AccountSettings from './customer/pages/AccountSettings.jsx';
import ChangePassword from './customer/pages/ChangePassword.jsx';
import CustomerAddresses from './customer/pages/CustomerAddresses.jsx';
import CustomerBookings from './customer/pages/CustomerBookings.jsx';

/**
 * Module-owned routing component for NearMate Authentication & Customer Management (Module 1).
 * Wraps routes in AuthProvider and protects /customer/* routes with ProtectedRoute.
 */
function AuthModule() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerDashboard />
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
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default AuthModule;
