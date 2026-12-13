import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import BookingShell from '../components/BookingShell.jsx';
import ReviewForm from '../components/ReviewForm.jsx';
import Card from '../../../components/common/Card.jsx';
import Loader from '../../../components/common/Loader.jsx';
import { getMyBookings } from '../services/bookingService.js';
import { createReview, getMyReviews } from '../services/reviewService.js';
import { formatDateTime } from '../utils/formatters.js';

function Reviews() {
  const [pendingReviewBookings, setPendingReviewBookings] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState('');
  const [banner, setBanner] = useState(null);

  const loadReviewsData = useCallback(async () => {
    try {
      const [bookingsRes, reviewsRes] = await Promise.all([
        getMyBookings({ status: 'Completed' }),
        getMyReviews(),
      ]);
      const reviewedIds = new Set((reviewsRes || []).map((r) => r.bookingId));
      const eligible = (bookingsRes?.bookings || []).filter(
        (b) => b.status === 'Completed' && !reviewedIds.has(b.bookingId)
      );
      setPendingReviewBookings(eligible);
      setMyReviews(reviewsRes || []);
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviewsData();
  }, [loadReviewsData]);

  const handleSubmit = async (payload) => {
    setSubmittingId(payload.bookingId);
    setBanner(null);
    try {
      await createReview(payload);
      setBanner({ type: 'success', text: `Review submitted for ${payload.bookingId}.` });
      await loadReviewsData();
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setSubmittingId('');
    }
  };

  return (
    <BookingShell
      pageTitle="Ratings & Reviews"
      pageSubtitle="Rate completed services, share feedback, and report unsatisfactory experiences."
    >
      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader size="lg" showLabel label="Loading reviews..." />
        </div>
      ) : (
        <div className="space-y-6">
          {banner && (
            <div
              className={[
                'p-4 rounded-nm-lg border text-sm font-medium',
                banner.type === 'error'
                  ? 'bg-danger-light border-danger/20 text-danger'
                  : 'bg-success-light border-success/20 text-success',
              ].join(' ')}
            >
              {banner.text}
            </div>
          )}

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-text-primary">
              Completed Bookings Awaiting Review ({pendingReviewBookings.length})
            </h2>
            {pendingReviewBookings.length === 0 ? (
              <Card>
                <p className="text-sm text-text-secondary">
                  No completed bookings awaiting your review.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pendingReviewBookings.map((booking) => (
                  <Card
                    key={booking.bookingId}
                    title={booking.serviceName}
                    subtitle={`${booking.bookingId} · Provider: ${booking.providerName || 'Provider'}`}
                  >
                    <ReviewForm
                      booking={booking}
                      onSubmit={handleSubmit}
                      submitting={submittingId === booking.bookingId}
                    />
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-text-primary">
              Your Submitted Reviews ({myReviews.length})
            </h2>
            {myReviews.length === 0 ? (
              <Card>
                <p className="text-sm text-text-secondary">You have not submitted any reviews yet.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myReviews.map((review) => (
                  <Card key={review._id} padding="md">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-primary">{review.bookingId}</p>
                        <h3 className="text-sm font-semibold text-text-primary mt-0.5">
                          {review.serviceName || 'Service Review'}
                        </h3>
                      </div>
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-nm bg-warning-light text-secondary text-xs font-bold">
                        <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                        {review.rating}/5
                      </div>
                    </div>
                    <p className="text-sm text-text-primary mt-2">{review.feedback}</p>
                    {review.isReported && (
                      <p className="text-xs font-medium text-danger mt-2">
                        Reported for Admin review: {review.reportReason}
                      </p>
                    )}
                    <p className="text-xs text-text-secondary mt-2">
                      Submitted on {formatDateTime(review.createdAt)}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </BookingShell>
  );
}

export default Reviews;
