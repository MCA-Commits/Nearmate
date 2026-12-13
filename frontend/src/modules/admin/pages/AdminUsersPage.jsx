import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import Card from '../../../components/common/Card.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { adminApi } from '../services/adminApi.js';

function AdminUsersPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(
    async (nextPage = page) => {
      setLoading(true);
      setError('');
      try {
        const response = await adminApi.users({
          search: search || undefined,
          role: role || undefined,
          status: status || undefined,
          page: nextPage,
          limit: 10,
        });
        setItems(response.data || []);
        setMeta(response.meta || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        setError(err?.message || 'Unable to load users.');
      } finally {
        setLoading(false);
      }
    },
    [page, role, search, status]
  );

  useEffect(() => {
    setPage(1);
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, status]);

  const handleStatus = async (user, nextStatus) => {
    setBusyId(user._id);
    setError('');
    try {
      await adminApi.updateUserStatus(user._id, nextStatus);
      await load(page);
    } catch (err) {
      setError(err?.message || 'Unable to update account status.');
    } finally {
      setBusyId('');
    }
  };

  const handleRole = async (user, nextRole) => {
    setBusyId(user._id);
    setError('');
    try {
      await adminApi.updateUserRole(user._id, nextRole);
      await load(page);
    } catch (err) {
      setError(err?.message || 'Unable to update role.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <AdminLayout
      pageTitle="User Management"
      pageSubtitle="Search, filter, block, and update roles for registered accounts."
    >
      <Card>
        <form
          className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            load(1);
          }}
        >
          <Input
            placeholder="Search name, email, mobile, city"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="h-10 rounded-nm border border-border bg-surface px-3 text-sm text-text-primary nm-focus-ring"
          >
            <option value="">All roles</option>
            <option value="customer">Customers</option>
            <option value="provider">Providers</option>
            <option value="admin">Administrators</option>
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 rounded-nm border border-border bg-surface px-3 text-sm text-text-primary nm-focus-ring"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
          <Button type="submit" variant="primary">
            Search
          </Button>
        </form>

        {error && <p className="mb-3 text-sm font-medium text-danger">{error}</p>}
        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader showLabel label="Loading users..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-text-secondary border-b border-border">
                  <th className="py-3 pr-4 font-medium">User</th>
                  <th className="py-3 pr-4 font-medium">Role</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 pr-4 font-medium">City</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-text-primary">
                        {user.name}
                      </p>
                      <p className="text-text-secondary">
                        {user.email}
                        {user.mobile ? ` · ${user.mobile}` : ''}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={user.role}
                        disabled={busyId === user._id}
                        onChange={(event) =>
                          handleRole(user, event.target.value)
                        }
                        className="h-9 rounded-nm border border-border bg-surface px-2 text-sm"
                      >
                        <option value="customer">customer</option>
                        <option value="provider">provider</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge value={user.status} />
                    </td>
                    <td className="py-3 pr-4 text-text-secondary">
                      {user.city || '—'}
                    </td>
                    <td className="py-3">
                      {user.status === 'blocked' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={busyId === user._id}
                          onClick={() => handleStatus(user, 'active')}
                        >
                          Unblock
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="danger"
                          loading={busyId === user._id}
                          onClick={() => handleStatus(user, 'blocked')}
                        >
                          Block
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && (
              <p className="py-8 text-center text-text-secondary">
                No users match the current filters.
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-sm text-text-secondary">
          <span>
            Page {meta.page} of {meta.pages} ({meta.total || 0} total)
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => {
                const next = page - 1;
                setPage(next);
                load(next);
              }}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= meta.pages}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                load(next);
              }}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </AdminLayout>
  );
}

export default AdminUsersPage;
