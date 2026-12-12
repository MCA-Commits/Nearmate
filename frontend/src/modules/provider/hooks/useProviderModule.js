import { useCallback, useEffect, useState } from 'react';
import { SERVICE_CATEGORIES } from '../constants/providerConstants.js';
import {
  getCategories,
  getMyProviderProfile,
} from '../services/providerApi.js';
import { listMyServices } from '../services/serviceApi.js';
import { getMyAvailability } from '../services/availabilityApi.js';
import { getVerificationStatus } from '../services/verificationApi.js';

/**
 * Coordinates loading and refreshing Module 2 provider workspace state.
 */
export function useProviderModule() {
  const [profile, setProfile] = useState(null);
  const [hasProfile, setHasProfile] = useState(true);
  const [services, setServices] = useState([]);
  const [availability, setAvailability] = useState(null);
  const [verification, setVerification] = useState(null);
  const [categories, setCategories] = useState(SERVICE_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const categoryResult = await getCategories().catch(() => null);
      if (Array.isArray(categoryResult) && categoryResult.length > 0) {
        setCategories(categoryResult.map((item) => (typeof item === 'string' ? item : item.name)));
      }

      const myProfile = await getMyProviderProfile();
      setProfile(myProfile);
      setHasProfile(true);

      const [myServices, myAvailability, myVerification] = await Promise.all([
        listMyServices().catch(() => []),
        getMyAvailability().catch(() => null),
        getVerificationStatus().catch(() => null),
      ]);

      setServices(Array.isArray(myServices) ? myServices : []);
      setAvailability(myAvailability);
      setVerification(myVerification);
    } catch (err) {
      if (err?.status === 404) {
        setProfile(null);
        setHasProfile(false);
        setServices([]);
        setAvailability(null);
        setVerification(null);
      } else {
        setError(err?.message || 'Failed to load provider workspace.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  return {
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
    reloadWorkspace: loadWorkspace,
  };
}

export default useProviderModule;
