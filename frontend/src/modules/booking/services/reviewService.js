import apiClient from './apiClient.js';

export async function createReview(payload) {
  const { data } = await apiClient.post('/reviews', payload);
  return data;
}

export async function getProviderReviews(providerId) {
  const { data } = await apiClient.get(`/reviews/provider/${encodeURIComponent(providerId)}`);
  return data.data;
}

export async function getMyReviews() {
  const { data } = await apiClient.get('/reviews/my-reviews');
  return data.data;
}
