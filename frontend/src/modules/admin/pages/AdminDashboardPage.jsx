import { useCallback, useEffect, useState } from 'react';
import Loader from '../../../components/common/Loader.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import AdminLayout from '../components/AdminLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import SimpleBarList from '../components/SimpleBarList.jsx';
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
      const response = await adminApi
      .stats()
      setStats(response.data);
      setError('');
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err.code === 'ERR_NETWORK'
          ? 'Cannot reach the API server. Make sure the backend is running on port 5000.'
          : err.response?.data?.message || 'Unable to load dashboard stats.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
    const intervalId = window.setInterval(() => loadStats(), 15000);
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
          <span className="hidden md:inline text-xs text-text-secondary">{refreshLabel}</span>
          <Button size="sm" variant="outline" loading={refreshing} onClick={() => loadStats(true)}>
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
      {error && <p className="text-sm font-medium text-danger">{error}</p>}
      {stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Customers" value={stats.totalCustomers} tone="primary" />
            <StatCard label="Providers" value={stats.totalProviders} tone="secondary" />
            <StatCard label="Categories" value={stats.totalCategories} tone="success" />
            <StatCard label="Bookings" value={stats.totalBookings} tone="primary" />
            <StatCard label="Pending bookings" value={stats.pendingBookings} tone="warning" />
            <StatCard label="Completed" value={stats.completedBookings} tone="success" />
            <StatCard label="Cancelled" value={stats.cancelledBookings} tone="danger" />
            <StatCard label="Open disputes" value={stats.openDisputes} tone="warning" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Provider verification" subtitle="Registration review pipeline">
              <SimpleBarList
                items={[
                  { name: 'Pending', count: stats.providerVerification.pending },
                  { name: 'Approved', count: stats.providerVerification.approved },
                  { name: 'Rejected', count: stats.providerVerification.rejected },
                  { name: 'Suspended', count: stats.providerVerification.suspended },
                ]}
              />
            </Card>
            <Card title="Attention needed" subtitle="Items that need administrator action">
              <ul className="space-y-3 text-sm">
                <li className="flex items-center justify-between">
                  <span className="text-text-secondary">Open complaints</span>
                  <span className="font-semibold text-text-primary">{stats.openComplaints}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-text-secondary">Active emergency requests</span>
                  <span className="font-semibold text-danger">{stats.emergencyBookings}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-text-secondary">Pending provider reviews</span>
                  <span className="font-semibold text-warning">{stats.providerVerification.pending}</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminDashboardPage;
