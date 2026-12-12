import { useId, useMemo, useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Input from '../../../components/common/Input.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Loader from '../../../components/common/Loader.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import {
  PROVIDER_PAGES,
  SERVICE_CATEGORIES,
} from '../constants/providerConstants.js';
import {
  deleteService,
  toggleServiceStatus,
} from '../services/serviceApi.js';
import {
  formatCurrency,
  formatPriceUnit,
  formatTimestamp,
  getToneBadgeClasses,
} from '../utils/formatters.js';

function ProviderServices({
  services = [],
  categories = SERVICE_CATEGORIES,
  hasProfile = true,
  loading = false,
  onNavigate,
  onEditService,
  onServicesChanged,
}) {
  const categoryFilterId = useId();
  const statusFilterId = useId();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewingService, setViewingService] = useState(null);
  const [deletingService, setDeletingService] = useState(null);
  const [togglingId, setTogglingId] = useState('');
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const availableCategories =
    Array.isArray(categories) && categories.length > 0 ? categories : SERVICE_CATEGORIES;

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      if (categoryFilter && service.category !== categoryFilter) return false;
      if (statusFilter === 'active' && !service.isActive) return false;
      if (statusFilter === 'inactive' && service.isActive) return false;
      if (query) {
        const matchName = String(service.serviceName || '').toLowerCase().includes(query);
        const matchDesc = String(service.description || '').toLowerCase().includes(query);
        const matchCat = String(service.category || '').toLowerCase().includes(query);
        return matchName || matchDesc || matchCat;
      }
      return true;
    });
  }, [services, searchQuery, categoryFilter, statusFilter]);

  const handleToggleStatus = async (service, nextStatus) => {
    setActionError('');
    setTogglingId(service._id);
    try {
      await toggleServiceStatus(service._id, nextStatus);
      if (onServicesChanged) {
        await onServicesChanged();
      }
    } catch (err) {
      setActionError(err?.message || 'Unable to update service status.');
    } finally {
      setTogglingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingService) return;
    setActionError('');
    setDeletingBusy(true);
    try {
      await deleteService(deletingService._id);
      setDeletingService(null);
      if (onServicesChanged) {
        await onServicesChanged();
      }
    } catch (err) {
      setActionError(err?.message || 'Unable to delete service.');
    } finally {
      setDeletingBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader size="lg" showLabel label="Loading your services..." />
      </div>
    );
  }

  if (!hasProfile) {
    return (
      <Card
        title="Create Provider Profile First"
        subtitle="A provider profile is required before adding or managing services."
      >
        <Button
          variant="primary"
          onClick={() => onNavigate && onNavigate(PROVIDER_PAGES.PROFILE)}
        >
          Go to Provider Profile
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {actionError && (
        <div
          role="alert"
          className="rounded-nm border border-danger/30 bg-danger-light px-4 py-3 text-sm text-danger font-medium"
        >
          {actionError}
        </div>
      )}

      {/* Search and Filter Bar */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <Input
              label="Search Services"
              placeholder="Search by service name, category, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor={categoryFilterId}
              className="block text-sm font-medium text-text-primary mb-1.5"
            >
              Category
            </label>
            <select
              id={categoryFilterId}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-10 rounded-nm bg-surface text-sm text-text-primary px-3.5 border border-border focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/20"
            >
              <option value="">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={statusFilterId}
              className="block text-sm font-medium text-text-primary mb-1.5"
            >
              Status
            </label>
            <select
              id={statusFilterId}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 rounded-nm bg-surface text-sm text-text-primary px-3.5 border border-border focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/20"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Services Grid or Empty State */}
      {filteredServices.length === 0 ? (
        <Card
          title={services.length === 0 ? 'No Services Added Yet' : 'No Matching Services'}
          subtitle={
            services.length === 0
              ? 'Add your first service so nearby customers can discover and book your work.'
              : 'Try clearing or adjusting your search filters.'
          }
        >
          <div className="flex flex-wrap gap-3">
            {services.length === 0 && onNavigate && (
              <Button variant="primary" onClick={() => onNavigate(PROVIDER_PAGES.ADD_SERVICE)}>
                Add Your First Service
              </Button>
            )}
            {(searchQuery || categoryFilter || statusFilter !== 'all') && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('');
                  setStatusFilter('all');
                }}
              >
                Reset Filters
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service._id}
              service={service}
              toggling={togglingId === service._id}
              onView={(item) => setViewingService(item)}
              onEdit={(item) => onEditService && onEditService(item)}
              onToggleStatus={handleToggleStatus}
              onDelete={(item) => setDeletingService(item)}
            />
          ))}
        </div>
      )}

      {/* View Individual Service Modal */}
      <Modal
        isOpen={Boolean(viewingService)}
        onClose={() => setViewingService(null)}
        title={viewingService?.serviceName || 'Service Details'}
        description={viewingService?.category || ''}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setViewingService(null)}>
              Close
            </Button>
            {viewingService && onEditService && (
              <Button
                variant="primary"
                onClick={() => {
                  const target = viewingService;
                  setViewingService(null);
                  onEditService(target);
                }}
              >
                Edit Service
              </Button>
            )}
          </>
        }
      >
        {viewingService && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getToneBadgeClasses(
                  viewingService.isActive ? 'success' : 'neutral'
                )}`}
              >
                {viewingService.isActive ? 'Active' : 'Inactive'}
              </span>
              <span className="text-base font-bold text-text-primary">
                {formatCurrency(viewingService.startingPrice)}{' '}
                <span className="text-xs font-normal text-text-secondary">
                  / {formatPriceUnit(viewingService.priceUnit)}
                </span>
              </span>
            </div>

            <p className="text-sm text-text-primary leading-relaxed">
              {viewingService.description}
            </p>

            {Array.isArray(viewingService.images) && viewingService.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {viewingService.images.map((img, idx) => (
                  <img
                    key={`${img.url}-${idx}`}
                    src={img.url}
                    alt={`${viewingService.serviceName} ${idx + 1}`}
                    className="w-full h-28 object-cover rounded-nm border border-border"
                  />
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-border text-xs text-text-secondary flex flex-wrap justify-between gap-2">
              <span>Created: {formatTimestamp(viewingService.createdAt)}</span>
              <span>Last Updated: {formatTimestamp(viewingService.updatedAt)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingService)}
        onClose={() => !deletingBusy && setDeletingService(null)}
        title="Delete Service"
        description="This action permanently removes the service from your catalog."
        footer={
          <>
            <Button
              variant="outline"
              disabled={deletingBusy}
              onClick={() => setDeletingService(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deletingBusy}
              onClick={handleConfirmDelete}
            >
              Delete Service
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-text-primary">
            {deletingService?.serviceName}
          </span>
          ?
        </p>
      </Modal>
    </div>
  );
}

export default ProviderServices;
