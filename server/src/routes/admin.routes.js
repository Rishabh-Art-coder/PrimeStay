import express from 'express';
import {
  deleteAdminListing,
  deleteAdminReview,
  deleteUser,
  getAdminBookings,
  getAdminListings,
  getAdminReviews,
  getOverview,
  getUsers,
  revokeUserSessions,
  toggleListing,
  updateBookingStatus,
  updateUserRole,
} from '../controllers/admin.controller.js';
import { authorizeRoles, protect } from '../middleware/auth.middleware.js';
import { writeLimiter } from '../middleware/rateLimiter.middleware.js';
import { validateBody, validateObjectId } from '../middleware/validate.middleware.js';
import {
  toggleListingSchema,
  updateBookingStatusSchema,
  updateUserRoleSchema,
} from '../validators/admin.validator.js';

const router = express.Router();

// Every admin route requires an authenticated active admin
router.use(protect, authorizeRoles('admin'));

router.get('/overview', getOverview);

router.get('/users', getUsers);
router.patch(
  '/users/:id/role',
  writeLimiter,
  validateObjectId('id'),
  validateBody(updateUserRoleSchema),
  updateUserRole
);
router.post('/users/:id/revoke', writeLimiter, validateObjectId('id'), revokeUserSessions);
router.delete('/users/:id', writeLimiter, validateObjectId('id'), deleteUser);

router.get('/listings', getAdminListings);
router.patch(
  '/listings/:id/toggle',
  writeLimiter,
  validateObjectId('id'),
  validateBody(toggleListingSchema),
  toggleListing
);
router.delete('/listings/:id', writeLimiter, validateObjectId('id'), deleteAdminListing);

router.get('/bookings', getAdminBookings);
router.patch(
  '/bookings/:id/status',
  writeLimiter,
  validateObjectId('id'),
  validateBody(updateBookingStatusSchema),
  updateBookingStatus
);

router.get('/reviews', getAdminReviews);
router.delete('/reviews/:id', writeLimiter, validateObjectId('id'), deleteAdminReview);

export default router;
