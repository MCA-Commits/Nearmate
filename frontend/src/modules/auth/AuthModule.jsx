import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import CustomerProfile from './customer/pages/CustomerProfile.jsx';
import EditCustomerProfile from './customer/pages/EditCustomerProfile.jsx';

/**
 * Module-owned routing component for NearMate Authentication & Customer Management (Module 1).
 * Handles auth routes (/login, /register, /forgot-password, /reset-password)
 * and customer profile preview routes (/customer/profile, /customer/profile/edit).
 */
function AuthModule() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/customer/profile" element={<CustomerProfile />} />
      <Route path="/customer/profile/edit" element={<EditCustomerProfile />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AuthModule;
