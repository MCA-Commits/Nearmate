import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import Card from '../../../components/common/Card.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import Modal from '../../../components/common/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { adminApi } from '../services/adminApi.js';

function AdminProvidersPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApi.providers({
        search: search || undefined,
        verificationStatus: verificationStatus || undefined,
        limit: 25,
      });
      setItems(response.data || []);
    } catch (err) {
      setError(err?.message || 'Unable to load providers.');
    } finally {
      setLoading(false);
    }
  }, [search, verificationStatus]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verificationStatus]);

  const openProvider = async (provider) => {
    setSelected(provider);
    setReason(provider.rejectionReason || '');
    setDetail(null);
    setError('');
    try {
      const response = await adminApi.provider(provider._id);
      setDetail(response.data);
    } catch (err) {
      setError(err?.message || 'Unable to load provider details.');
    }
  };

  const refreshDetail = async (id) => {
    const [list, response] = await Promise.all([
      adminApi.providers({
        search: search || undefined,
        verificationStatus: verificationStatus || undefined,
        limit: 25,
      }),
      adminApi.provider(id),
    ]);
    setItems(list.data || []);
    setDetail(response.data);
  };

  const act = async (fn) => {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      await fn();
      await refreshDetail(selected._id);
    } catch (err) {
      setError(err?.message || 'Unable to update provider.');
    } finally {
      setBusy(false);
    }
  };

  const current = detail?.provider;

  return (
    <AdminLayout
      pageTitle="Provider Management"
      pageSubtitle="Review registrations, verify identity documents, approve, reject, or suspend providers."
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
            placeholder="Search business, owner, city, or phone"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            value={verificationStatus}
            onChange={(event) => setVerificationStatus(event.target.value)}
            className="h-10 rounded-nm border border-border bg-surface px-3 text-sm text-text-primary nm-focus-ring"
          >
            <option value="">All verification statuses</option>
            <option value="not_submitted">Not submitted</option>
            <option value="pending">Pending review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
          <Button type="submit">Filter</Button>
        </form>

        {error && !selected && (
          <p className="mb-3 text-sm font-medium text-danger">{error}</p>
        )}
        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader showLabel label="Loading providers..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-text-secondary border-b border-border">
                  <th className="py-3 pr-4 font-medium">Provider</th>
                  <th className="py-3 pr-4 font-medium">City</th>
                  <th className="py-3 pr-4 font-medium">Profile</th>
                  <th className="py-3 pr-4 font-medium">Verification</th>
                  <th className="py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((provider) => (
                  <tr
                    key={provider._id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-text-primary">
                        {provider.businessName}
                      </p>
                      <p className="text-text-secondary">
                        {provider.ownerName} · {provider.email}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-text-secondary">
                      {provider.city || '—'}
                    </td>
                    <td className="py-3 pr-4 text-text-secondary">
                      {provider.profileCompletion?.percentage ?? 0}%
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge value={provider.verificationStatus} />
                    </td>
                    <td className="py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openProvider(provider)}
                      >
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && (
              <p className="py-8 text-center text-text-secondary">
                No providers found.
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
        title={current?.businessName || selected?.businessName || 'Provider Review'}
        description="Verify identity documents, inspect activity, and update verification status."
        size="xl"
        footer={
          current ? (
            <>
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button
                variant="danger"
                loading={busy}
                onClick={() =>
                  act(() =>
                    adminApi.suspendProvider(
                      current._id,
                      reason || 'Suspended by administrator.'
                    )
                  )
                }
              >
                Suspend
              </Button>
              <Button
                variant="outline"
                loading={busy}
                onClick={() =>
                  act(() => adminApi.rejectProvider(current._id, reason))
                }
              >
                Reject
              </Button>
              <Button
                variant="primary"
                loading={busy}
                onClick={() => act(() => adminApi.approveProvider(current._id))}
              >
                Approve
              </Button>
            </>
          ) : null
        }
      >
        {!current ? (
          <Loader showLabel label="Loading provider..." />
        ) : (
          <div className="space-y-5">
            {error && <p className="text-sm font-medium text-danger">{error}</p>}
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-secondary">Status:</span>
              <StatusBadge value={current.verificationStatus} />
              {current.rejectionReason && (
                <span className="text-xs text-danger">
                  ({current.rejectionReason})
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <p>
                <span className="text-text-secondary">Owner:</span>{' '}
                {current.ownerName}
              </p>
              <p>
                <span className="text-text-secondary">Phone:</span>{' '}
                {current.contactNumber}
              </p>
              <p>
                <span className="text-text-secondary">Type:</span>{' '}
                {current.providerType}
              </p>
              <p>
                <span className="text-text-secondary">Experience:</span>{' '}
                {current.yearsOfExperience} years
              </p>
              <p className="sm:col-span-2">
                <span className="text-text-secondary">Address:</span>{' '}
                {current.address}, {current.city} - {current.pinCode}
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Verification Documents</h4>
              {current.documents?.length ? (
                <div className="space-y-2">
                  {current.documents.map((doc) => (
                    <div
                      key={doc._id}
                      className="flex items-center justify-between gap-3 border border-border rounded-nm px-3 py-2"
                    >
                      <div>
                        <p className="font-medium text-sm">
                          {doc.name}{' '}
                          <span className="text-xs text-text-secondary uppercase">
                            ({doc.group})
                          </span>
                        </p>
                        {doc.docNumberMasked && (
                          <p className="text-xs text-text-secondary">
                            ID: {doc.docNumberMasked}
                          </p>
                        )}
                        {doc.url && (
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-primary hover:underline"
                          >
                            Open document
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          value={doc.verified ? 'approved' : 'pending'}
                        >
                          {doc.verified ? 'Verified' : 'Unverified'}
                        </StatusBadge>
                        {doc.group !== 'legacy' && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() =>
                              act(() =>
                                adminApi.verifyDocument(current._id, {
                                  documentId: doc._id,
                                  group: doc.group,
                                  index: doc.index,
                                  verified: !doc.verified,
                                })
                              )
                            }
                          >
                            {doc.verified ? 'Unverify' : 'Verify'}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-secondary">
                  No verification documents submitted yet.
                </p>
              )}
            </div>

            <Input
              label="Rejection / Suspension Reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Required when rejecting a registration"
            />

            <div>
              <h4 className="font-semibold mb-2">Provider Activity</h4>
              <p className="text-sm text-text-secondary mb-2">
                Services listed: {detail.activity?.serviceCount ?? 0} ·
                Completed jobs: {detail.activity?.completedJobs ?? 0} · Last
                active:{' '}
                {detail.activity?.lastActiveAt
                  ? new Date(detail.activity.lastActiveAt).toLocaleString()
                  : '—'}
              </p>
              <ul className="space-y-1 text-sm">
                {(detail.activity?.recentBookings || []).map((booking) => (
                  <li
                    key={booking._id}
                    className="flex justify-between gap-3 py-1"
                  >
                    <span>
                      {booking.referenceId} · {booking.serviceName}
                    </span>
                    <StatusBadge value={booking.status} />
                  </li>
                ))}
                {!detail.activity?.recentBookings?.length && (
                  <li className="text-text-secondary">No recent bookings.</li>
                )}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}

export default AdminProvidersPage;
