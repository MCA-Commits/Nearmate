import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import DashboardLayout from '../../components/layouts/DashboardLayout.jsx';
import { PROVIDER_PAGES } from './constants/providerConstants.js';
import { useProviderModule } from './hooks/useProviderModule.js';
import { updateAvailability } from './services/availabilityApi.js';
import { listMyServices } from './services/serviceApi.js';
import ProviderDashboard from './pages/ProviderDashboard.jsx';
import ProviderProfile from './pages/ProviderProfile.jsx';
import ProviderServices from './pages/ProviderServices.jsx';
import AddService from './pages/AddService.jsx';
import EditService from './pages/EditService.jsx';
import ProviderAvailability from './pages/ProviderAvailability.jsx';
import ProviderVerification from './pages/ProviderVerification.jsx';
import { getToneBadgeClasses, getVerificationMeta } from './utils/formatters.js';

const PAGE_METADATA = {
  [PROVIDER_PAGES.DASHBOARD]: {
    title: 'Provider Dashboard',
    subtitle: 'Overview of your profile, services, live availability, and verification status.',
  },
  [PROVIDER_PAGES.PROFILE]: {
    title: 'Provider Profile',
    subtitle: 'Manage business details, contact numbers, location, and photos.',
  },
  [PROVIDER_PAGES.SERVICES]: {
    title: 'My Services',
    subtitle: 'Create, organize, activate, and update your offered services.',
  },
  [PROVIDER_PAGES.ADD_SERVICE]: {
    title: 'Add Service',
    subtitle: 'Add a new service offering to your NearMate provider profile.',
  },
  [PROVIDER_PAGES.EDIT_SERVICE]: {
    title: 'Edit Service',
    subtitle: 'Modify an existing service listing.',
  },
  [PROVIDER_PAGES.AVAILABILITY]: {
    title: 'Availability Management',
    subtitle: 'Update real-time status, working hours, breaks, coverage radius, and leave.',
  },
  [PROVIDER_PAGES.VERIFICATION]: {
    title: 'Verification Management',
    subtitle: 'Submit identity and business documents for NearMate Admin verification.',
  },
};

function ProviderWorkspace({
  initialPage = PROVIDER_PAGES.DASHBOARD,
  initialServiceId = null,
  navbarRightContent = null,
}) {
  const [activePage, setActivePage] = useState(initialPage);
  const [editingService, setEditingService] = useState(null);

  const {
    profile,
    setProfile,
    hasProfile,
    setHasProfile,
    services,
    setServices,
    availability,
    setAvailability,
    verification,
    setVerification,
    categories,
    loading,
    error,
    reloadWorkspace,
  } = useProviderModule();

  const handleNavigate = (page, payload = null) => {
    if (page === PROVIDER_PAGES.EDIT_SERVICE) {
      setEditingService(payload || null);
    } else {
      setEditingService(null);
    }
    setActivePage(page);
  };

  const handleRefreshServices = async () => {
    const updated = await listMyServices().catch(() => services);
    setServices(Array.isArray(updated) ? updated : []);
  };

  const handleQuickAvailabilityChange = async (nextStatus) => {
    const updated = await updateAvailability({ status: nextStatus });
    setAvailability(updated);
  };

  const verificationMeta = getVerificationMeta(
    verification?.status || profile?.verification?.status
  );

  const sidebarItems = [
    {
      id: PROVIDER_PAGES.DASHBOARD,
      label: 'Dashboard',
      href: '#provider-dashboard',
      active: activePage === PROVIDER_PAGES.DASHBOARD,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.DASHBOARD);
      },
    },
    {
      id: PROVIDER_PAGES.PROFILE,
      label: 'Provider Profile',
      href: '#provider-profile',
      active: activePage === PROVIDER_PAGES.PROFILE,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.PROFILE);
      },
    },
    {
      id: PROVIDER_PAGES.SERVICES,
      label: 'My Services',
      href: '#provider-services',
      badge: services.length,
      active:
        activePage === PROVIDER_PAGES.SERVICES ||
        activePage === PROVIDER_PAGES.EDIT_SERVICE,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.SERVICES);
      },
    },
    {
      id: PROVIDER_PAGES.ADD_SERVICE,
      label: 'Add Service',
      href: '#provider-add-service',
      active: activePage === PROVIDER_PAGES.ADD_SERVICE,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.ADD_SERVICE);
      },
    },
    {
      id: PROVIDER_PAGES.AVAILABILITY,
      label: 'Availability',
      href: '#provider-availability',
      active: activePage === PROVIDER_PAGES.AVAILABILITY,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.AVAILABILITY);
      },
    },
    {
      id: PROVIDER_PAGES.VERIFICATION,
      label: 'Verification',
      href: '#provider-verification',
      active: activePage === PROVIDER_PAGES.VERIFICATION,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.VERIFICATION);
      },
    },
  ];

  const navLinks = [
    {
      id: 'nav-dashboard',
      label: 'Overview',
      href: '#provider-dashboard',
      active: activePage === PROVIDER_PAGES.DASHBOARD,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.DASHBOARD);
      },
    },
    {
      id: 'nav-services',
      label: 'Services',
      href: '#provider-services',
      active:
        activePage === PROVIDER_PAGES.SERVICES ||
        activePage === PROVIDER_PAGES.ADD_SERVICE ||
        activePage === PROVIDER_PAGES.EDIT_SERVICE,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.SERVICES);
      },
    },
    {
      id: 'nav-availability',
      label: 'Availability',
      href: '#provider-availability',
      active: activePage === PROVIDER_PAGES.AVAILABILITY,
      onClick: (e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.AVAILABILITY);
      },
    },
  ];

  const meta = PAGE_METADATA[activePage] || PAGE_METADATA[PROVIDER_PAGES.DASHBOARD];

  const pageActions =
    activePage === PROVIDER_PAGES.SERVICES || activePage === PROVIDER_PAGES.DASHBOARD ? (
      <Button
        variant="primary"
        onClick={() =>
          handleNavigate(hasProfile ? PROVIDER_PAGES.ADD_SERVICE : PROVIDER_PAGES.PROFILE)
        }
      >
        {hasProfile ? 'Add Service' : 'Create Profile'}
      </Button>
    ) : null;

  return (
    <DashboardLayout
      navLinks={navLinks}
      sidebarItems={sidebarItems}
      brandHref="#provider-dashboard"
      onBrandClick={(e) => {
        e.preventDefault();
        handleNavigate(PROVIDER_PAGES.DASHBOARD);
      }}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      pageActions={pageActions}
      navbarRightContent={
        navbarRightContent || (
          <span
            className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getToneBadgeClasses(
              verificationMeta.tone
            )}`}
          >
            {verificationMeta.label}
          </span>
        )
      }
    >
      {activePage === PROVIDER_PAGES.DASHBOARD && (
        <ProviderDashboard
          profile={profile}
          hasProfile={hasProfile}
          services={services}
          availability={availability}
          verification={verification}
          loading={loading}
          error={error}
          onNavigate={handleNavigate}
          onQuickAvailabilityChange={handleQuickAvailabilityChange}
          onRetry={reloadWorkspace}
        />
      )}

      {activePage === PROVIDER_PAGES.PROFILE && (
        <ProviderProfile
          profile={profile}
          hasProfile={hasProfile}
          loading={loading}
          onProfileSaved={async (savedProfile) => {
            setProfile(savedProfile);
            setHasProfile(true);
            await reloadWorkspace();
          }}
        />
      )}

      {activePage === PROVIDER_PAGES.SERVICES && (
        <ProviderServices
          services={services}
          categories={categories}
          hasProfile={hasProfile}
          loading={loading}
          onNavigate={handleNavigate}
          onEditService={(service) => handleNavigate(PROVIDER_PAGES.EDIT_SERVICE, service)}
          onServicesChanged={handleRefreshServices}
        />
      )}

      {activePage === PROVIDER_PAGES.ADD_SERVICE && (
        <AddService
          categories={categories}
          hasProfile={hasProfile}
          onNavigate={handleNavigate}
          onCreated={async () => {
            await handleRefreshServices();
            handleNavigate(PROVIDER_PAGES.SERVICES);
          }}
          onCancel={() => handleNavigate(PROVIDER_PAGES.SERVICES)}
        />
      )}

      {activePage === PROVIDER_PAGES.EDIT_SERVICE && (
        <EditService
          serviceId={editingService?._id || initialServiceId}
          initialService={editingService}
          categories={categories}
          onUpdated={async () => {
            await handleRefreshServices();
            handleNavigate(PROVIDER_PAGES.SERVICES);
          }}
          onCancel={() => handleNavigate(PROVIDER_PAGES.SERVICES)}
        />
      )}

      {activePage === PROVIDER_PAGES.AVAILABILITY && (
        <ProviderAvailability
          availability={availability}
          hasProfile={hasProfile}
          loading={loading}
          onNavigate={handleNavigate}
          onAvailabilityChanged={(updated) => setAvailability(updated)}
        />
      )}

      {activePage === PROVIDER_PAGES.VERIFICATION && (
        <ProviderVerification
          profile={profile}
          verification={verification}
          hasProfile={hasProfile}
          loading={loading}
          onNavigate={handleNavigate}
          onVerificationChanged={(updated) => {
            setVerification(updated);
            if (profile) {
              setProfile({
                ...profile,
                verification: {
                  ...(profile.verification || {}),
                  status: updated.status,
                },
              });
            }
          }}
        />
      )}
    </DashboardLayout>
  );
}

export default ProviderWorkspace;
