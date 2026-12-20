import express from 'express';
import {
  cancelBooking,
  createBooking,
  getHostBookings,
  getMyBookings,
} from '../controllers/booking.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { writeLimiter } from '../middleware/rateLimiter.middleware.js';
import { validateBody, validateObjectId } from '../middleware/validate.middleware.js';
import { createBookingSchema } from '../validators/booking.validator.js';

const router = express.Router();

router.use(protect);

router.get('/mine', getMyBookings);
router.get('/host', getHostBookings);
router.post('/', writeLimiter, validateBody(createBookingSchema), createBooking);
router.patch('/:id/cancel', writeLimiter, validateObjectId('id'), cancelBooking);

export default router;
