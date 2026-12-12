import { Navigate } from 'react-router-dom';
import Loader from '../../../components/common/Loader.jsx';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';

function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, loading } = useAdminAuth();

  if (loading) {
    return <Loader fullScreen showLabel label="Checking administrator session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default ProtectedAdminRoute;
