import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider } from './modules/admin/context/AdminAuthContext.jsx';
import ProtectedAdminRoute from './modules/admin/components/ProtectedAdminRoute.jsx';
import AdminLoginPage from './modules/admin/pages/AdminLoginPage.jsx';
import AdminDashboardPage from './modules/admin/pages/AdminDashboardPage.jsx';
import AdminUsersPage from './modules/admin/pages/AdminUsersPage.jsx';
import AdminProvidersPage from './modules/admin/pages/AdminProvidersPage.jsx';
import AdminCategoriesPage from './modules/admin/pages/AdminCategoriesPage.jsx';
import AdminBookingsPage from './modules/admin/pages/AdminBookingsPage.jsx';
import AdminComplaintsPage from './modules/admin/pages/AdminComplaintsPage.jsx';
import AdminReportsPage from './modules/admin/pages/AdminReportsPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboardPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedAdminRoute>
                <AdminUsersPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/providers"
            element={
              <ProtectedAdminRoute>
                <AdminProvidersPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedAdminRoute>
                <AdminCategoriesPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedAdminRoute>
                <AdminBookingsPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <ProtectedAdminRoute>
                <AdminComplaintsPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedAdminRoute>
                <AdminReportsPage />
              </ProtectedAdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

export default App;
