import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import Card from '../../../components/common/Card.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import Modal from '../../../components/common/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { adminApi } from '../services/adminApi.js';

const STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'confirmed',
  'on_the_way',
  'in_progress',
  'completed',
  'cancelled',
];

function AdminBookingsPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [emergency, setEmergency] = useState('');
  const [dispute, setDispute] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [resolution, setResolution] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApi.bookings({
        search: search || undefined,
        status: status || undefined,
        emergency: emergency || undefined,
        dispute: dispute || undefined,
        limit: 25,
      });
      setItems(response.data || []);
    } catch (err) {
      setError(err?.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [dispute, emergency, search, status]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, emergency, dispute]);

  const resolve = async () => {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      await adminApi.resolveDispute(selected._id, resolution);
      setSelected(null);
      setResolution('');
      await load();
    } catch (err) {
      setError(err?.message || 'Unable to resolve dispute.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout
      pageTitle="Booking Management"
      pageSubtitle="Monitor booking status, emergency requests, and customer disputes."
    >
      <Card>
        <form
          className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-5"
          onSubmit={(event) => {
            event.preventDefault();
            load();
          }}
        >
          <Input
            placeholder="Search reference, service, city"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 rounded-nm border border-border bg-surface px-3 text-sm"
          >
            <option value="">All statuses</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
          <select
            value={emergency}
            onChange={(event) => setEmergency(event.target.value)}
            className="h-10 rounded-nm border border-border bg-surface px-3 text-sm"
          >
            <option value="">All requests</option>
            <option value="true">Emergency only</option>
          </select>
          <select
            value={dispute}
            onChange={(event) => setDispute(event.target.value)}
            className="h-10 rounded-nm border border-border bg-surface px-3 text-sm"
          >
            <option value="">All bookings</option>
            <option value="true">Disputes only</option>
          </select>
          <Button type="submit">Search</Button>
        </form>

        {error && !selected && (
          <p className="mb-3 text-sm font-medium text-danger">{error}</p>
        )}
        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader showLabel label="Loading bookings..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-text-secondary border-b border-border">
                  <th className="py-3 pr-4 font-medium">Booking</th>
                  <th className="py-3 pr-4 font-medium">Customer</th>
                  <th className="py-3 pr-4 font-medium">Provider</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Flags &amp; Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((booking) => (
                  <tr
                    key={booking._id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-text-primary">
                        {booking.referenceId}
                      </p>
                      <p className="text-text-secondary">
                        {booking.serviceName}
                        {booking.city ? ` · ${booking.city}` : ''}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      {booking.customer?.name || '—'}
                    </td>
                    <td className="py-3 pr-4">
                      {booking.provider?.businessName || '—'}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge value={booking.status} />
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {booking.isEmergency && (
                          <StatusBadge value="emergency" />
                        )}
                        {booking.hasDispute ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelected(booking);
                              setResolution('');
                              setError('');
                            }}
                          >
                            Resolve Dispute
                          </Button>
                        ) : booking.disputeResolution ? (
                          <span className="text-xs text-success">
                            Dispute resolved
                          </span>
                        ) : (
                          <span className="text-xs text-text-secondary">
                            {booking.bookingType}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && (
              <p className="py-8 text-center text-text-secondary">
                No bookings found.
              </p>
            )}
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Dispute · ${selected?.referenceId || ''}`}
        description={selected?.disputeNote}
        footer={
          <>
            <Button variant="outline" onClick={() => setSelected(null)}>
              Cancel
            </Button>
            <Button variant="primary" loading={busy} onClick={resolve}>
              Resolve Dispute
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {error && <p className="text-sm font-medium text-danger">{error}</p>}
          <Input
            label="Resolution"
            required
            value={resolution}
            onChange={(event) => setResolution(event.target.value)}
            placeholder="Describe how this dispute was handled"
          />
        </div>
      </Modal>
    </AdminLayout>
  );
}

export default AdminBookingsPage;
