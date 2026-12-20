import { z } from 'zod';

const ratingValue = z.coerce.number().min(1).max(5);

export const createReviewSchema = z.object({
  rating: ratingValue,
  comment: z
    .string({ required_error: 'Please share a few words about your stay' })
    .trim()
    .min(3, 'Review must be at least 3 characters')
    .max(1200, 'Review cannot exceed 1200 characters'),
  subRatings: z
    .object({
      cleanliness: ratingValue.optional(),
      accuracy: ratingValue.optional(),
      checkIn: ratingValue.optional(),
      communication: ratingValue.optional(),
      location: ratingValue.optional(),
      value: ratingValue.optional(),
    })
    .optional(),
});
