import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../../../components/common/Loader.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import AdminLayout from '../components/AdminLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import SimpleBarList from '../components/SimpleBarList.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { adminApi } from '../services/adminApi.js';

function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadStats = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const response = await adminApi.stats();
      setStats(response.data);
      setError('');
      setLastUpdated(new Date());
    } catch (err) {
      setError(err?.message || 'Unable to load dashboard stats.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
    const intervalId = window.setInterval(() => loadStats(), 20000);
    return () => window.clearInterval(intervalId);
  }, [loadStats]);

  useEffect(() => {
    const refreshOnFocus = () => {
      if (document.visibilityState === 'visible') loadStats();
    };
    document.addEventListener('visibilitychange', refreshOnFocus);
    return () => document.removeEventListener('visibilitychange', refreshOnFocus);
  }, [loadStats]);

  const refreshLabel = lastUpdated
    ? `Updated ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
    : 'Not updated';

  return (
    <AdminLayout
      pageTitle="Admin Dashboard"
      pageSubtitle="Platform overview for users, providers, bookings, and verification."
      pageActions={
        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-xs text-text-secondary">
            {refreshLabel}
          </span>
          <Button
            size="sm"
            variant="outline"
            loading={refreshing}
            onClick={() => loadStats(true)}
          >
            Refresh
          </Button>
        </div>
      }
    >
      {loading && (
        <div className="py-16 flex justify-center">
          <Loader showLabel label="Loading platform analytics..." />
        </div>
      )}
      {error && <p className="text-sm font-medium text-danger mb-4">{error}</p>}
      {stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Customers"
              value={stats.totalCustomers}
              tone="primary"
            />
            <StatCard
              label="Providers"
              value={stats.totalProviders}
              tone="secondary"
            />
            <StatCard
              label="Categories"
              value={stats.totalCategories}
              tone="success"
            />
            <StatCard
              label="Bookings"
              value={stats.totalBookings}
              tone="primary"
            />
            <StatCard
              label="Pending bookings"
              value={stats.pendingBookings}
              tone="warning"
            />
            <StatCard
              label="Completed"
              value={stats.completedBookings}
              tone="success"
            />
            <StatCard
              label="Cancelled"
              value={stats.cancelledBookings}
              tone="danger"
            />
            <StatCard
              label="Open disputes"
              value={stats.openDisputes}
              tone="warning"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card
              title="Provider Verification"
              subtitle="Registration and document review pipeline"
            >
              <SimpleBarList
                items={[
                  {
                    name: 'Not submitted',
                    count: stats.providerVerification?.not_submitted || 0,
                  },
                  {
                    name: 'Pending review',
                    count: stats.providerVerification?.pending || 0,
                  },
                  {
                    name: 'Approved',
                    count: stats.providerVerification?.approved || 0,
                  },
                  {
                    name: 'Rejected',
                    count: stats.providerVerification?.rejected || 0,
                  },
                  {
                    name: 'Suspended',
                    count: stats.providerVerification?.suspended || 0,
                  },
                ]}
              />
            </Card>

            <Card
              title="Attention Needed"
              subtitle="Items requiring administrator action"
            >
              <ul className="space-y-3 text-sm">
                <li className="flex items-center justify-between">
                  <Link
                    to="/admin/providers"
                    className="text-text-secondary hover:text-primary"
                  >
                    Pending provider verifications
                  </Link>
                  <span className="font-semibold text-warning">
                    {stats.providerVerification?.pending || 0}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <Link
                    to="/admin/complaints"
                    className="text-text-secondary hover:text-primary"
                  >
                    Open / investigating complaints
                  </Link>
                  <span className="font-semibold text-text-primary">
                    {stats.openComplaints}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <Link
                    to="/admin/bookings"
                    className="text-text-secondary hover:text-primary"
                  >
                    Active emergency requests
                  </Link>
                  <span className="font-semibold text-danger">
                    {stats.emergencyBookings}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <Link
                    to="/admin/bookings"
                    className="text-text-secondary hover:text-primary"
                  >
                    Unresolved booking disputes
                  </Link>
                  <span className="font-semibold text-warning">
                    {stats.openDisputes}
                  </span>
                </li>
              </ul>
            </Card>
          </div>

          <Card
            title="Recent Admin Activity"
            subtitle="Audit log of recent moderation and configuration changes"
          >
            {stats.recentActivity?.length ? (
              <ul className="divide-y divide-border text-sm">
                {stats.recentActivity.map((item) => (
                  <li
                    key={item._id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge value={item.action} />
                        <span className="font-medium text-text-primary truncate">
                          {item.adminName}
                        </span>
                      </div>
                      {item.targetType && (
                        <p className="text-xs text-text-secondary mt-0.5 truncate">
                          Target: {item.targetType} ({item.targetId})
                        </p>
                      )}
                    </div>
                    <span className="text-xs text-text-secondary shrink-0">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : ''}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-secondary">
                No admin actions recorded yet.
              </p>
            )}
          </Card>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminDashboardPage;
