import { z } from 'zod';
import mongoose from 'mongoose';
import { CHECK_IN_TIMES, CHECK_OUT_TIMES, MAX_BOOKING_NIGHTS } from '../constants/index.js';

export const createBookingSchema = z.object({
  listingId: z
    .string({ required_error: 'Listing ID is required' })
    .refine((id) => mongoose.isValidObjectId(id), 'Invalid listing ID'),
  checkIn: z.string({ required_error: 'Check-in date is required' }).trim(),
  checkOut: z.string().trim().optional(),
  days: z.coerce.number().int().min(1).max(MAX_BOOKING_NIGHTS).optional(),
  checkInTime: z.enum(CHECK_IN_TIMES).optional().default('02:00 PM'),
  checkOutTime: z.enum(CHECK_OUT_TIMES).optional().default('11:00 AM'),
  guests: z
    .object({
      adults: z.coerce.number().int().min(1).max(24).optional().default(1),
      children: z.coerce.number().int().min(0).max(24).optional().default(0),
      infants: z.coerce.number().int().min(0).max(10).optional().default(0),
    })
    .optional()
    .default({ adults: 1, children: 0, infants: 0 }),
  specialRequest: z.string().trim().max(500).optional().default(''),
});
