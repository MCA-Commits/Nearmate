import { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import SimpleBarList from '../components/SimpleBarList.jsx';
import StatCard from '../components/StatCard.jsx';
import { adminApi } from '../services/adminApi.js';

function sumCounts(rows = []) {
  return rows.reduce((total, row) => total + Number(row.count || 0), 0);
}

function AdminReportsPage() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [range, setRange] = useState(30);

  const load = async (days = range) => {
    setLoading(true);
    setError('');
    const from = new Date();
    from.setDate(from.getDate() - days);
    try {
      const response = await adminApi.reports({ from: from.toISOString() });
      setReports(response.data);
    } catch (err) {
      setError(err?.message || 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const bookingStatusItems = (reports?.bookingStatistics?.byStatus || []).map(
    (row) => ({
      name: String(row._id || 'unknown').replaceAll('_', ' '),
      count: row.count,
    })
  );

  return (
    <AdminLayout
      pageTitle="Reports and Analytics"
      pageSubtitle="Customer and provider registrations, bookings, popular categories, and location trends."
      pageActions={
        <div className="flex flex-wrap gap-2">
          {[7, 30, 90].map((days) => (
            <Button
              key={days}
              size="sm"
              variant={range === days ? 'primary' : 'outline'}
              onClick={() => setRange(days)}
            >
              Last {days} days
            </Button>
          ))}
        </div>
      }
    >
      {loading && (
        <div className="py-16 flex justify-center">
          <Loader showLabel label="Loading reports..." />
        </div>
      )}
      {error && <p className="text-sm font-medium text-danger mb-4">{error}</p>}
      {reports && !loading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="New customers"
              value={sumCounts(reports.customerRegistrations)}
              tone="primary"
            />
            <StatCard
              label="New providers"
              value={sumCounts(reports.providerRegistrations)}
              tone="secondary"
            />
            <StatCard
              label="Bookings"
              value={sumCounts(reports.bookingStatistics?.byDay)}
              tone="success"
            />
            <StatCard
              label="Emergency bookings"
              value={reports.bookingStatistics?.emergencyCount || 0}
              tone="danger"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card
              title="Booking Statistics"
              subtitle="Status mix for the selected period"
            >
              <SimpleBarList items={bookingStatusItems} />
            </Card>
            <Card
              title="Popular Service Categories"
              subtitle="Most booked categories"
            >
              <SimpleBarList items={reports.popularCategories || []} />
            </Card>
            <Card
              title="Most Searched Services"
              subtitle="Top customer search queries"
            >
              <SimpleBarList
                items={reports.mostSearched || []}
                nameKey="query"
              />
            </Card>
            <Card
              title="Location-wise Service Statistics"
              subtitle="Bookings grouped by city"
            >
              <SimpleBarList
                items={reports.locationStats || []}
                nameKey="city"
              />
            </Card>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminReportsPage;
