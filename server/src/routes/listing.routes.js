import express from 'express';
import {
  createListing,
  deleteListing,
  getListingById,
  getListings,
  getListingsMeta,
  getMyListings,
  updateListing,
} from '../controllers/listing.controller.js';
import { optionalAuth, protect } from '../middleware/auth.middleware.js';
import { writeLimiter } from '../middleware/rateLimiter.middleware.js';
import { validateBody, validateObjectId } from '../middleware/validate.middleware.js';
import { createListingSchema, updateListingSchema } from '../validators/listing.validator.js';

const router = express.Router();

router.get('/meta', getListingsMeta);
router.get('/host/mine', protect, getMyListings);
router.get('/', optionalAuth, getListings);
router.get('/:id', optionalAuth, validateObjectId('id'), getListingById);

router.post('/', protect, writeLimiter, validateBody(createListingSchema), createListing);
router.put(
  '/:id',
  protect,
  writeLimiter,
  validateObjectId('id'),
  validateBody(updateListingSchema),
  updateListing
);
router.delete('/:id', protect, writeLimiter, validateObjectId('id'), deleteListing);

export default router;
