import { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout.jsx';
import Card from '../../../components/common/Card.jsx';
import Input from '../../../components/common/Input.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { adminApi } from '../services/adminApi.js';

const EMPTY_FORM = {
  name: '',
  description: '',
  icon: 'other',
  services: '',
};

function AdminCategoriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApi.categories();
      setItems(response.data || []);
    } catch (err) {
      setError(err?.message || 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description || '',
      icon: category.icon || 'other',
      services: (category.services || []).join(', '),
    });
    setError('');
    setOpen(true);
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await adminApi.updateCategory(editing._id, form);
      } else {
        await adminApi.createCategory(form);
      }
      setOpen(false);
      await load();
    } catch (err) {
      setError(err?.message || 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setError('');
    try {
      await adminApi.deleteCategory(category._id);
      await load();
    } catch (err) {
      setError(err?.message || 'Unable to delete category.');
    }
  };

  return (
    <AdminLayout
      pageTitle="Service Categories"
      pageSubtitle="Add, edit, and manage category names, descriptions, icons, and services."
      pageActions={<Button onClick={openCreate}>Add Category</Button>}
    >
      {error && <p className="mb-4 text-sm font-medium text-danger">{error}</p>}
      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader showLabel label="Loading categories..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((category) => (
            <Card
              key={category._id}
              title={category.name}
              subtitle={category.description}
              headerAction={
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(category)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => remove(category)}
                  >
                    Delete
                  </Button>
                </div>
              }
            >
              <p className="text-xs uppercase tracking-wide text-text-secondary mb-2">
                Icon: {category.icon || 'other'} · Available services
              </p>
              <div className="flex flex-wrap gap-2">
                {(category.services || []).map((service) => (
                  <span
                    key={service}
                    className="px-2.5 py-1 rounded-full bg-primary-light text-primary text-xs font-medium"
                  >
                    {service}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={save}>
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Name"
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
          />
          <Input
            label="Icon key"
            helperText="Examples: vehicle, plumbing, electrical, appliances, construction, home, essential, other"
            value={form.icon}
            onChange={(event) => setForm({ ...form, icon: event.target.value })}
          />
          <Input
            label="Available services"
            helperText="Comma-separated list"
            value={form.services}
            onChange={(event) =>
              setForm({ ...form, services: event.target.value })
            }
          />
        </div>
      </Modal>
    </AdminLayout>
  );
}

export default AdminCategoriesPage;
