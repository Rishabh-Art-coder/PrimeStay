import Review from '../models/Review.js';
import Listing from '../models/Listing.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getListingReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ listing: req.params.listingId })
    .populate('author', 'name avatar joinedYear')
    .sort({ createdAt: -1 });
  res.json({ reviews });
});

export const createReview = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.listingId);
  if (!listing || !listing.isPublished) {
    throw new AppError('Listing not found.', 404);
  }

  if (listing.host.equals(req.user._id)) {
    throw new AppError('Hosts cannot review their own listing.', 400);
  }

  const existingReview = await Review.findOne({
    listing: listing._id,
    author: req.user._id,
  }).select('_id');
  if (existingReview) {
    throw new AppError('You have already submitted a review for this stay.', 409);
  }

  const { rating, comment, subRatings } = req.body;
  const safeRating = Math.round(rating * 10) / 10;

  const review = await Review.create({
    listing: listing._id,
    author: req.user._id,
    rating: safeRating,
    comment,
    subRatings: {
      cleanliness: subRatings?.cleanliness ?? safeRating,
      accuracy: subRatings?.accuracy ?? safeRating,
      checkIn: subRatings?.checkIn ?? safeRating,
      communication: subRatings?.communication ?? safeRating,
      location: subRatings?.location ?? safeRating,
      value: subRatings?.value ?? safeRating,
    },
  });

  const [populated, updatedListing] = await Promise.all([
    Review.findById(review._id).populate('author', 'name avatar joinedYear'),
    Listing.findById(listing._id).select('rating reviewCount'),
  ]);

  res.status(201).json({
    review: populated,
    rating: updatedListing.rating,
    reviewCount: updatedListing.reviewCount,
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new AppError('Review not found.', 404);
  }

  const isOwner = review.author.equals(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You can only delete your own review.', 403);
  }

  await Review.findOneAndDelete({ _id: review._id });
  const updatedListing = await Listing.findById(review.listing).select('rating reviewCount');
  res.json({
    message: 'Review removed.',
    rating: updatedListing?.rating || 0,
    reviewCount: updatedListing?.reviewCount || 0,
  });
});
