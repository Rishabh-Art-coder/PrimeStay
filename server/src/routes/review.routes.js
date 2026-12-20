import express from 'express';
import {
  createReview,
  deleteReview,
  getListingReviews,
} from '../controllers/review.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { writeLimiter } from '../middleware/rateLimiter.middleware.js';
import { validateBody, validateObjectId } from '../middleware/validate.middleware.js';
import { createReviewSchema } from '../validators/review.validator.js';

const router = express.Router();

router.get('/listing/:listingId', validateObjectId('listingId'), getListingReviews);
router.post(
  '/listing/:listingId',
  protect,
  writeLimiter,
  validateObjectId('listingId'),
  validateBody(createReviewSchema),
  createReview
);
router.delete('/:id', protect, writeLimiter, validateObjectId('id'), deleteReview);

export default router;
