import { z } from 'zod';
import { BOOKING_STATUSES, USER_ROLES } from '../constants/index.js';

export const updateUserRoleSchema = z
  .object({
    role: z.enum(USER_ROLES).optional(),
    superhost: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  });

export const toggleListingSchema = z
  .object({
    isPublished: z.boolean().optional(),
    guestFavorite: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  });

export const updateBookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES),
});
