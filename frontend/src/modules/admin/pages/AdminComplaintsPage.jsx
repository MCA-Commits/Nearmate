import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import Card from '../../../components/common/Card.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import Modal from '../../../components/common/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { adminApi } from '../services/adminApi.js';

function AdminComplaintsPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    subject: '',
    description: '',
    customerName: '',
    providerName: '',
    bookingReference: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApi.complaints({
        status: status || undefined,
        search: search || undefined,
        limit: 25,
      });
      setItems(response.data || []);
    } catch (err) {
      setError(err?.message || 'Unable to load complaints.');
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const openComplaint = async (complaint) => {
    setSelected(complaint);
    setNote('');
    setDetail(null);
    setError('');
    try {
      const response = await adminApi.complaint(complaint._id);
      setDetail(response.data);
    } catch (err) {
      setError(err?.message || 'Unable to load complaint details.');
    }
  };

  const act = async (fn) => {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      await fn();
      const [list, response] = await Promise.all([
        adminApi.complaints({
          status: status || undefined,
          search: search || undefined,
          limit: 25,
        }),
        adminApi.complaint(selected._id),
      ]);
      setItems(list.data || []);
      setDetail(response.data);
      setNote('');
    } catch (err) {
      setError(err?.message || 'Unable to update complaint.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = async () => {
    setBusy(true);
    setError('');
    try {
      await adminApi.createComplaint(newForm);
      setCreateOpen(false);
      setNewForm({
        subject: '',
        description: '',
        customerName: '',
        providerName: '',
        bookingReference: '',
      });
      await load();
    } catch (err) {
      setError(err?.message || 'Unable to log complaint.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout
      pageTitle="Complaint Management"
      pageSubtitle="Investigate reported providers, resolve issues, and keep complaint history."
      pageActions={
        <Button onClick={() => setCreateOpen(true)}>Log Complaint</Button>
      }
    >
      <Card>
        <form
          className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5"
          onSubmit={(event) => {
            event.preventDefault();
            load();
          }}
        >
          <Input
            placeholder="Search subject or description"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 rounded-nm border border-border bg-surface px-3 text-sm text-text-primary nm-focus-ring"
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
          </select>
          <Button type="submit">Search</Button>
        </form>

        {error && !selected && !createOpen && (
          <p className="mb-3 text-sm font-medium text-danger">{error}</p>
        )}
        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader showLabel label="Loading complaints..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-text-secondary border-b border-border">
                  <th className="py-3 pr-4 font-medium">Complaint</th>
                  <th className="py-3 pr-4 font-medium">Customer</th>
                  <th className="py-3 pr-4 font-medium">Provider</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((complaint) => (
                  <tr
                    key={complaint._id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-text-primary">
                        {complaint.subject}
                      </p>
                      <p className="text-text-secondary">
                        {complaint.booking?.bookingReference ||
                          complaint.bookingReference ||
                          'No booking linked'}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      {complaint.customer?.name || '—'}
                    </td>
                    <td className="py-3 pr-4">
                      {complaint.provider?.businessName || '—'}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge value={complaint.status} />
                    </td>
                    <td className="py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openComplaint(complaint)}
                      >
                        Investigate
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && (
              <p className="py-8 text-center text-text-secondary">
                No complaints found.
              </p>
            )}
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => {
          setSelected(null);
          setDetail(null);
        }}
        title={detail?.subject || selected?.subject || 'Complaint Details'}
        size="lg"
        footer={
          detail ? (
            <>
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              {detail.status !== 'resolved' && (
                <>
                  <Button
                    variant="outline"
                    loading={busy}
                    onClick={() =>
                      act(() =>
                        adminApi.investigateComplaint(detail._id, note)
                      )
                    }
                  >
                    Mark Investigating
                  </Button>
                  <Button
                    variant="primary"
                    loading={busy}
                    onClick={() =>
                      act(() => adminApi.resolveComplaint(detail._id, note))
                    }
                  >
                    Resolve
                  </Button>
                </>
              )}
            </>
          ) : null
        }
      >
        {!detail ? (
          <Loader showLabel label="Loading complaint..." />
        ) : (
          <div className="space-y-4 text-sm">
            {error && <p className="text-sm font-medium text-danger">{error}</p>}
            <p className="text-text-secondary">{detail.description}</p>
            {detail.resolution && (
              <div className="p-3 rounded-nm bg-success-light/40 border border-success/20">
                <p className="font-semibold text-success">Resolution</p>
                <p className="text-text-primary mt-1">{detail.resolution}</p>
              </div>
            )}
            {detail.status !== 'resolved' && (
              <Input
                label="Investigation Note / Resolution"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Required when resolving a complaint"
              />
            )}
            <div>
              <h4 className="font-semibold mb-2">Complaint History</h4>
              <ul className="space-y-2">
                {(detail.history || []).map((entry, index) => (
                  <li
                    key={`${entry.action}-${index}`}
                    className="border border-border rounded-nm px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <StatusBadge value={entry.action} />
                      <span className="text-xs text-text-secondary">
                        {entry.createdAt
                          ? new Date(entry.createdAt).toLocaleString()
                          : ''}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="mt-1 text-sm text-text-secondary">
                        {entry.note}
                      </p>
                    )}
                    {entry.admin?.name && (
                      <p className="mt-1 text-xs text-text-secondary">
                        By {entry.admin.name}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Log Customer Complaint"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={busy} onClick={handleCreate}>
              Submit Complaint
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {error && <p className="text-sm font-medium text-danger">{error}</p>}
          <Input
            label="Subject"
            required
            value={newForm.subject}
            onChange={(event) =>
              setNewForm({ ...newForm, subject: event.target.value })
            }
          />
          <Input
            label="Description"
            required
            value={newForm.description}
            onChange={(event) =>
              setNewForm({ ...newForm, description: event.target.value })
            }
          />
          <Input
            label="Customer Name"
            value={newForm.customerName}
            onChange={(event) =>
              setNewForm({ ...newForm, customerName: event.target.value })
            }
          />
          <Input
            label="Reported Provider Name"
            value={newForm.providerName}
            onChange={(event) =>
              setNewForm({ ...newForm, providerName: event.target.value })
            }
          />
          <Input
            label="Booking Reference (Optional)"
            value={newForm.bookingReference}
            onChange={(event) =>
              setNewForm({ ...newForm, bookingReference: event.target.value })
            }
          />
        </div>
      </Modal>
    </AdminLayout>
  );
}

export default AdminComplaintsPage;
