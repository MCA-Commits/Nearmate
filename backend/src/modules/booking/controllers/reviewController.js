import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import { AppError, sendSuccess } from '../../../utils/apiResponse.js';
import { syncProviderRatingToModule2 } from '../services/integrationService.js';

export async function createReview(req, res, next) {
  try {
    const { bookingId, rating, feedback, isReported = false, reportReason = '' } = req.body;

    if (!bookingId) {
      throw new AppError('bookingId is required.', 400);
    }
    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      throw new AppError('Rating must be between 1 and 5.', 400);
    }
    const trimmedFeedback = String(feedback || '').trim();
    if (trimmedFeedback.length < 5) {
      throw new AppError('Written feedback must be at least 5 characters.', 400);
    }

    const query = mongoose.Types.ObjectId.isValid(bookingId)
      ? { $or: [{ _id: bookingId }, { bookingId }] }
      : { bookingId };
    const booking = await Booking.findOne(query);

    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }
    if (booking.customerId !== req.user.id) {
      throw new AppError('Only the customer who placed this booking can submit a review.', 403);
    }
    if (booking.status !== 'Completed') {
      throw new AppError('Reviews can only be submitted for completed bookings.', 400);
    }

    const existingReview = await Review.findOne({ bookingId: booking.bookingId });
    if (existingReview) {
      throw new AppError('A review has already been submitted for this booking.', 409);
    }

    const review = await Review.create({
      bookingId: booking.bookingId,
      bookingRef: booking._id,
      customerId: req.user.id,
      customerName: req.user.name || booking.customerName || 'Customer',
      providerId: booking.providerId,
      serviceId: booking.serviceId,
      serviceName: booking.serviceName,
      rating: numericRating,
      feedback: trimmedFeedback,
      isReported: Boolean(isReported),
      reportReason: isReported ? String(reportReason || '').trim() : '',
    });

    const stats = await Review.aggregate([
      { $match: { providerId: booking.providerId } },
      {
        $group: {
          _id: '$providerId',
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const averageRating = stats[0] ? Number(stats[0].averageRating.toFixed(2)) : numericRating;
    const totalReviews = stats[0]?.totalReviews || 1;

    await syncProviderRatingToModule2({
      providerId: booking.providerId,
      averageRating,
      totalReviews,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Review submitted successfully.',
      data: { review, averageRating, totalReviews },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getReviewsByProvider(req, res, next) {
  try {
    const { providerId } = req.params;
    const [reviews, stats] = await Promise.all([
      Review.find({ providerId }).sort({ createdAt: -1 }),
      Review.aggregate([
        { $match: { providerId } },
        {
          $group: {
            _id: '$providerId',
            averageRating: { $avg: '$rating' },
            totalReviews: { $sum: 1 },
          },
        },
      ]),
    ]);

    return sendSuccess(res, {
      message: 'Provider reviews fetched.',
      data: {
        providerId,
        averageRating: stats[0] ? Number(stats[0].averageRating.toFixed(2)) : 0,
        totalReviews: stats[0]?.totalReviews || 0,
        reviews,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyReviews(req, res, next) {
  try {
    const reviews = await Review.find({ customerId: req.user.id }).sort({ createdAt: -1 });
    return sendSuccess(res, {
      message: 'Customer reviews fetched.',
      data: reviews,
    });
  } catch (err) {
    return next(err);
  }
}
