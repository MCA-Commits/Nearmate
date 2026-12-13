import { useState } from 'react';
import { Flag, Star } from 'lucide-react';
import Button from '../../../components/common/Button.jsx';
import { validateReviewForm } from '../utils/bookingValidation.js';

function ReviewForm({ booking, onSubmit, submitting = false }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isReported, setIsReported] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateReviewForm({
      rating,
      feedback,
      isReported,
      reportReason,
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    await onSubmit({
      bookingId: booking.bookingId,
      rating,
      feedback: feedback.trim(),
      isReported,
      reportReason: isReported ? reportReason.trim() : '',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <span className="block text-sm font-medium text-text-primary mb-2">
          Your Rating <span className="text-danger">*</span>
        </span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = (hoverRating || rating) >= star;
            return (
              <button
                key={star}
                type="button"
                onClick={() => {
                  setRating(star);
                  setErrors((prev) => ({ ...prev, rating: '' }));
                }}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                className="p-1 rounded-nm nm-focus-ring"
              >
                <Star
                  className={[
                    'w-7 h-7 transition-colors',
                    active ? 'text-warning fill-warning' : 'text-slate-300',
                  ].join(' ')}
                />
              </button>
            );
          })}
          <span className="ml-2 text-sm font-semibold text-text-primary">{rating} / 5</span>
        </div>
        {errors.rating && <p className="mt-1 text-xs font-medium text-danger">{errors.rating}</p>}
      </div>

      <div>
        <label htmlFor="review-feedback" className="block text-sm font-medium text-text-primary mb-1.5">
          Written Feedback <span className="text-danger">*</span>
        </label>
        <textarea
          id="review-feedback"
          rows={3}
          placeholder="Share how the service went, punctuality, pricing transparency, and quality..."
          value={feedback}
          onChange={(e) => {
            setFeedback(e.target.value);
            if (errors.feedback) setErrors((prev) => ({ ...prev, feedback: '' }));
          }}
          className="w-full p-3 rounded-nm bg-surface border border-border text-sm text-text-primary placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        {errors.feedback && <p className="mt-1 text-xs font-medium text-danger">{errors.feedback}</p>}
      </div>

      <div className="pt-1">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={isReported}
            onChange={(e) => setIsReported(e.target.checked)}
            className="rounded border-border text-danger focus:ring-danger"
          />
          <Flag className="w-3.5 h-3.5 text-danger" />
          <span>Report unsatisfactory service for Admin review</span>
        </label>

        {isReported && (
          <div className="mt-2">
            <textarea
              rows={2}
              placeholder="Describe the issue for NearMate support..."
              value={reportReason}
              onChange={(e) => {
                setReportReason(e.target.value);
                if (errors.reportReason) setErrors((prev) => ({ ...prev, reportReason: '' }));
              }}
              className="w-full p-2.5 rounded-nm bg-danger-light/40 border border-danger/30 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-danger/20"
            />
            {errors.reportReason && (
              <p className="mt-1 text-xs font-medium text-danger">{errors.reportReason}</p>
            )}
          </div>
        )}
      </div>

      <Button type="submit" variant="primary" loading={submitting}>
        Submit Review
      </Button>
    </form>
  );
}

export default ReviewForm;
