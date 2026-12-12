import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../components/layouts/DashboardLayout.jsx';
import Button from '../../../components/common/Button.jsx';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', path: '/admin' },
  { id: 'users', label: 'Users', path: '/admin/users' },
  { id: 'providers', label: 'Providers', path: '/admin/providers' },
  { id: 'categories', label: 'Categories', path: '/admin/categories' },
  { id: 'bookings', label: 'Bookings', path: '/admin/bookings' },
  { id: 'complaints', label: 'Complaints', path: '/admin/complaints' },
  { id: 'reports', label: 'Reports', path: '/admin/reports' },
];

function AdminLayout({ pageTitle, pageSubtitle, pageActions, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAdminAuth();

  const sidebarItems = NAV_ITEMS.map((item) => ({
    id: item.id,
    label: item.label,
    href: item.path,
    active:
      item.path === '/admin'
        ? location.pathname === '/admin'
        : location.pathname.startsWith(item.path),
    onClick: (event) => {
      event.preventDefault();
      navigate(item.path);
    },
  }));

  return (
    <DashboardLayout
      navLinks={[]}
      sidebarItems={sidebarItems}
      brandHref="/admin"
      onBrandClick={(event) => {
        event.preventDefault();
        navigate('/admin');
      }}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      pageActions={pageActions}
      navbarRightContent={
        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-sm text-text-secondary truncate max-w-[160px]">
            {user?.name}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              logout();
              navigate('/admin/login');
            }}
          >
            Sign out
          </Button>
        </div>
      }
    >
      {children}
    </DashboardLayout>
  );
}

export default AdminLayout;
