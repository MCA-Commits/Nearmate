import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/layouts/DashboardLayout.jsx';
import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';
import Loader from '../../../../components/common/Loader.jsx';
import Modal from '../../../../components/common/Modal.jsx';
import AddressCard from '../components/AddressCard.jsx';
import AddressFormModal from '../components/AddressFormModal.jsx';
import customerAddressService from '../../../../services/customerAddressService.js';
import { getCustomerNavLinks, getCustomerSidebarItems } from '../utils/customerNav.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * NearMate Customer Addresses Page (Module 1).
 * Route: /customer/addresses
 */
function CustomerAddresses() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSettingDefault, setIsSettingDefault] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const loadAddresses = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await customerAddressService.listAddresses();
      setAddresses(result.addresses);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load your saved addresses.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleFutureFeatureClick = (featureName) => {
    setNotice({
      type: 'info',
      message: `${featureName} is planned for a future stage and is not active yet.`,
    });
  };

  const handleOpenAdd = () => {
    setEditingAddress(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (address) => {
    setEditingAddress(address);
    setIsFormOpen(true);
  };

  const handleSaveAddress = async (payload) => {
    setIsSaving(true);
    setNotice(null);
    try {
      if (editingAddress?.id) {
        const result = await customerAddressService.updateAddress(
          editingAddress.id,
          payload
        );
        setNotice({
          type: 'success',
          message: result.message || 'Address updated successfully.',
        });
      } else {
        const result = await customerAddressService.createAddress(payload);
        setNotice({
          type: 'success',
          message: result.message || 'Address created successfully.',
        });
      }
      setIsFormOpen(false);
      setEditingAddress(null);
      await loadAddresses();
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.id) return;
    setIsDeleting(true);
    setNotice(null);
    try {
      const result = await customerAddressService.deleteAddress(deleteTarget.id);
      setNotice({
        type: 'success',
        message: result.message || 'Address deleted successfully.',
      });
      setDeleteTarget(null);
      await loadAddresses();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err?.message || 'Unable to delete address.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSetDefault = async (address) => {
    setIsSettingDefault(true);
    setNotice(null);
    try {
      const result = await customerAddressService.setDefaultAddress(address.id);
      setNotice({
        type: 'success',
        message: result.message || 'Default address updated successfully.',
      });
      await loadAddresses();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err?.message || 'Unable to update default address.',
      });
    } finally {
      setIsSettingDefault(false);
    }
  };

  const navLinks = getCustomerNavLinks('addresses', navigate);
  const sidebarItems = getCustomerSidebarItems(
    'addresses',
    navigate,
    handleFutureFeatureClick
  );

  return (
    <DashboardLayout
      navLinks={navLinks}
      sidebarItems={sidebarItems}
      brandHref="/customer/profile"
      onBrandClick={(event) => {
        event.preventDefault();
        navigate('/customer/profile');
      }}
      pageTitle="My Addresses"
      pageSubtitle="Manage your saved service and delivery addresses."
      pageActions={
        <Button
          variant="primary"
          size="md"
          onClick={handleOpenAdd}
          disabled={isLoading}
        >
          Add New Address
        </Button>
      }
      navbarRightContent={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
            {user?.email || 'Customer'}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            loading={isSigningOut}
          >
            Sign Out
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <Card padding="lg">
          <div className="py-12 flex justify-center">
            <Loader size="lg" showLabel label="Loading your addresses..." />
          </div>
        </Card>
      ) : loadError ? (
        <Card
          title="Unable to Load Addresses"
          subtitle="We could not retrieve your saved addresses from the server."
        >
          <div className="space-y-4">
            <p role="alert" className="text-sm text-danger font-medium">
              {loadError}
            </p>
            <Button variant="primary" size="sm" onClick={loadAddresses}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {notice?.message && (
            <div
              role={notice.type === 'error' ? 'alert' : 'status'}
              className={[
                'rounded-nm border px-4 py-3 text-sm flex items-center justify-between gap-3',
                notice.type === 'error'
                  ? 'bg-danger-light border-danger/30 text-danger'
                  : notice.type === 'success'
                    ? 'bg-success-light border-success/30 text-success'
                    : 'bg-primary-light border-primary/30 text-text-primary',
              ].join(' ')}
            >
              <p>{notice.message}</p>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-xs font-semibold text-primary hover:underline shrink-0 nm-focus-ring rounded"
              >
                Dismiss
              </button>
            </div>
          )}

          {addresses.length === 0 ? (
            <Card padding="lg">
              <div className="py-8 text-center space-y-3 max-w-md mx-auto">
                <h3 className="text-lg font-semibold text-text-primary">
                  No saved addresses yet
                </h3>
                <p className="text-sm text-text-secondary">
                  Add your home, work, or other service addresses to book nearby professionals faster.
                </p>
                <div className="pt-2">
                  <Button variant="primary" onClick={handleOpenAdd}>
                    Add Your First Address
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {addresses.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  onEdit={handleOpenEdit}
                  onDelete={(target) => setDeleteTarget(target)}
                  onSetDefault={handleSetDefault}
                  isBusy={isSettingDefault || isDeleting || isSaving}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <AddressFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingAddress(null);
        }}
        onSubmit={handleSaveAddress}
        initialAddress={editingAddress}
        isSubmitting={isSaving}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => (isDeleting ? undefined : setDeleteTarget(null))}
        title="Delete Address"
        description="Are you sure you want to delete this saved address?"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              loading={isDeleting}
            >
              Delete Address
            </Button>
          </>
        }
      >
        <p className="text-text-secondary">
          {deleteTarget
            ? `${deleteTarget.fullName} — ${deleteTarget.addressLine1}, ${deleteTarget.city}`
            : ''}
        </p>
      </Modal>
    </DashboardLayout>
  );
}

export default CustomerAddresses;
