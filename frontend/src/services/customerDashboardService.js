import apiClient from './apiClient.js';

/**
 * Customer Dashboard API service.
 * Fetches aggregated profile, stats, and recent bookings from GET /customers/me/dashboard.
 */
export async function getDashboardSummary() {
  const response = await apiClient.get('/customers/me/dashboard');
  const data = response.data?.data || {};
  const rawProfile = data.profile || null;

  return {
    ...response.data,
    profile: rawProfile
      ? {
          ...rawProfile,
          photoUrl: rawProfile.profilePhoto?.url || '',
          createdAt: rawProfile.createdAt
            ? new Date(rawProfile.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })
            : '',
        }
      : null,
    stats: data.stats || {
      totalBookings: 0,
      upcomingBookings: 0,
      completedBookings: 0,
      savedAddresses: 0,
    },
    recentBookings: data.recentBookings || [],
  };
}

const customerDashboardService = {
  getDashboardSummary,
};

export default customerDashboardService;
