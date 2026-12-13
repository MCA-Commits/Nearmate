import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../components/layouts/DashboardLayout.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import customerAddressService from '../../../services/customerAddressService.js';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import {
  getCustomerNavLinks,
  getCustomerSidebarItems,
} from '../../auth/customer/utils/customerNav.jsx';
import discoveryApi from '../services/discoveryApi.js';
import LocationSelectorBar from '../components/LocationSelectorBar.jsx';
import DiscoveryFiltersBar from '../components/DiscoveryFiltersBar.jsx';
import DiscoveryMap from '../components/DiscoveryMap.jsx';
import ProviderDiscoveryCard from '../components/ProviderDiscoveryCard.jsx';
import ServiceCompareGrid from '../components/ServiceCompareGrid.jsx';
import ProviderDetailModal from '../components/ProviderDetailModal.jsx';

const INITIAL_FILTERS = {
  q: '',
  category: '',
  city: '',
  pinCode: '',
  radiusKm: 'all',
  availability: 'all',
  minPrice: '',
  maxPrice: '',
  minRating: '',
  verifiedOnly: false,
  sortBy: 'availability',
};

function ServiceDiscovery() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [gpsCoords, setGpsCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);

  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [services, setServices] = useState([]);
  const [searchCenter, setSearchCenter] = useState(null);
  const [viewMode, setViewMode] = useState('providers');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedProvider, setSelectedProvider] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const loadMetadata = useCallback(async () => {
    const [cats, addrRes] = await Promise.all([
      discoveryApi.getDiscoveryCategories().catch(() => []),
      customerAddressService.listAddresses().catch(() => ({ addresses: [] })),
    ]);
    setCategories(cats);
    setSavedAddresses(addrRes?.addresses || []);
  }, []);

  const runSearch = useCallback(
    async (activeFilters = filters, coords = gpsCoords, mode = viewMode) => {
      setIsLoading(true);
      setError('');
      try {
        const queryParams = {
          q: activeFilters.q,
          category: activeFilters.category,
          city: activeFilters.city,
          pinCode: activeFilters.pinCode,
          radiusKm: activeFilters.radiusKm,
          availability: activeFilters.availability,
          minPrice: activeFilters.minPrice,
          maxPrice: activeFilters.maxPrice,
          minRating: activeFilters.minRating,
          verifiedOnly: activeFilters.verifiedOnly ? 'true' : '',
          sortBy: activeFilters.sortBy,
          lat: coords?.lat,
          lng: coords?.lng,
        };

        if (mode === 'compare') {
          const [provRes, srvRes] = await Promise.all([
            discoveryApi.discoverProviders(queryParams),
            discoveryApi.discoverServices(queryParams),
          ]);
          setProviders(provRes.providers || []);
          setServices(srvRes.services || []);
          setSearchCenter(provRes.searchCenter || null);
        } else {
          const provRes = await discoveryApi.discoverProviders(queryParams);
          setProviders(provRes.providers || []);
          setSearchCenter(provRes.searchCenter || null);
        }
      } catch (err) {
        setError(err?.message || 'Unable to load nearby services.');
      } finally {
        setIsLoading(false);
      }
    },
    [filters, gpsCoords, viewMode]
  );

  useEffect(() => {
    loadMetadata();
  }, [loadMetadata]);

  useEffect(() => {
    const timer = setTimeout(() => {
      runSearch(filters, gpsCoords, viewMode);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters, gpsCoords, viewMode, runSearch]);

  const handleDetectGps = () => {
    if (!window.navigator?.geolocation) {
      setGpsStatus('Browser geolocation is unavailable. Enter a city or PIN code instead.');
      return;
    }

    setIsLocating(true);
    setGpsStatus('Detecting your current GPS location...');
    window.navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setGpsCoords(coords);
        setGpsStatus('Unknown Location Mode active using your current GPS location');
        setFilters((prev) => ({
          ...prev,
          radiusKm: prev.radiusKm === 'all' ? '10' : prev.radiusKm,
          sortBy: 'nearest',
        }));
        setIsLocating(false);
      },
      (geoErr) => {
        setIsLocating(false);
        setGpsStatus(
          geoErr?.message || 'Unable to access GPS. Please enter city or PIN code manually.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleCityChange = (nextCity, immediate = false) => {
    setFilters((prev) => ({ ...prev, city: nextCity }));
    if (immediate) {
      setGpsStatus(nextCity ? `Showing providers in ${nextCity}` : '');
    }
  };

  const handleSelectSavedAddress = (addr) => {
    setGpsCoords(null);
    setGpsStatus(`Location set to saved ${addr.addressType} address: ${addr.city}`);
    setFilters((prev) => ({
      ...prev,
      city: addr.city || '',
      pinCode: addr.postalCode || '',
    }));
  };

  const handleClearLocation = () => {
    setGpsCoords(null);
    setGpsStatus('');
    setFilters((prev) => ({
      ...prev,
      city: '',
      pinCode: '',
      radiusKm: 'all',
    }));
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setGpsCoords(null);
    setGpsStatus('');
    setFilters(INITIAL_FILTERS);
  };

  const openProviderDetails = async (providerOrId) => {
    const providerId =
      typeof providerOrId === 'string'
        ? providerOrId
        : providerOrId?.providerId || providerOrId?._id;

    if (!providerId) return;

    setIsModalOpen(true);
    setIsModalLoading(true);
    setSelectedProvider(
      typeof providerOrId === 'object' ? providerOrId : null
    );

    try {
      const fullDetails = await discoveryApi.getProviderDetails(
        providerId,
        gpsCoords
      );
      setSelectedProvider(fullDetails);
    } catch {
      // Keep summary card data if detail fetch fails
    } finally {
      setIsModalLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <DashboardLayout
      navLinks={getCustomerNavLinks('discover', navigate)}
      sidebarItems={getCustomerSidebarItems('discover', navigate)}
      brandHref="/customer/dashboard"
      onBrandClick={(e) => {
        e.preventDefault();
        navigate('/customer/dashboard');
      }}
      pageTitle="Discover Nearby Services"
      pageSubtitle="Find verified mechanics, plumbers, electricians, and local pros by location, availability, and price."
      pageActions={
        <Button
          variant="outline"
          onClick={() => runSearch(filters, gpsCoords, viewMode)}
          disabled={isLoading}
        >
          Refresh Results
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
      <div className="space-y-6">
        <LocationSelectorBar
          city={filters.city}
          pinCode={filters.pinCode}
          radiusKm={filters.radiusKm}
          gpsCoords={gpsCoords}
          gpsStatus={gpsStatus}
          isLocating={isLocating}
          savedAddresses={savedAddresses}
          onCityChange={handleCityChange}
          onPinCodeChange={(val) => handleFilterChange('pinCode', val)}
          onRadiusChange={(val) => handleFilterChange('radiusKm', val)}
          onDetectGps={handleDetectGps}
          onClearLocation={handleClearLocation}
          onSelectSavedAddress={handleSelectSavedAddress}
          onApplySearch={() => runSearch(filters, gpsCoords, viewMode)}
        />

        <DiscoveryFiltersBar
          filters={filters}
          categories={categories}
          viewMode={viewMode}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          onViewModeChange={setViewMode}
        />

        <DiscoveryMap
          providers={providers}
          customerCoords={gpsCoords}
          searchCenter={searchCenter}
          radiusKm={filters.radiusKm}
          onSelectProvider={openProviderDetails}
        />

        {isLoading ? (
          <Card padding="lg">
            <div className="py-12 flex justify-center">
              <Loader size="lg" showLabel label="Finding nearby service providers..." />
            </div>
          </Card>
        ) : error ? (
          <Card title="Unable to Load Services">
            <div className="space-y-3">
              <p role="alert" className="text-sm text-danger font-medium">
                {error}
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => runSearch(filters, gpsCoords, viewMode)}
              >
                Retry
              </Button>
            </div>
          </Card>
        ) : viewMode === 'compare' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-text-primary">
                Service Price Comparison ({services.length})
              </h2>
            </div>
            <ServiceCompareGrid
              services={services}
              onInspectProvider={openProviderDetails}
            />
          </div>
        ) : providers.length === 0 ? (
          <Card
            title="No Providers Match Your Filters"
            subtitle="Try resetting filters, expanding your radius, or searching another city."
          >
            <Button variant="primary" size="sm" onClick={handleResetFilters}>
              Show All Available Providers
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-text-primary">
                Matching Providers ({providers.length})
              </h2>
              <p className="text-xs text-text-secondary">
                Available providers are prioritized first
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {providers.map((provider) => (
                <ProviderDiscoveryCard
                  key={provider.providerId}
                  provider={provider}
                  customerCoords={gpsCoords}
                  onViewDetails={openProviderDetails}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <ProviderDetailModal
        provider={selectedProvider}
        isOpen={isModalOpen}
        isLoading={isModalLoading}
        customerCoords={gpsCoords}
        onClose={() => setIsModalOpen(false)}
      />
    </DashboardLayout>
  );
}

export default ServiceDiscovery;
