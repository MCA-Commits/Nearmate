import { Navigate, useLocation } from 'react-router-dom';
import Loader from '../../../components/common/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Guards customer-only routes using centralized AuthContext state.
 * Redirects unauthenticated visitors to /login without infinite redirect loops.
 */
function ProtectedRoute({ allowedRoles = [], redirectTo = '/login', children }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loader fullScreen showLabel label="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}

export default ProtectedRoute;
