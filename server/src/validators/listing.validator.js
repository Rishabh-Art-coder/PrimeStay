import { z } from 'zod';
import { LISTING_CATEGORIES, PROPERTY_TYPES } from '../constants/index.js';
import { isSafeHttpUrl } from '../utils/security.js';

const locationSchema = z.object({
  address: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().min(1, 'City is required').max(80),
  state: z.string().trim().max(80).optional().default(''),
  country: z.string().trim().min(1, 'Country is required').max(80),
  region: z.string().trim().max(80).optional().default(''),
  lat: z.coerce.number().min(-90, 'Latitude must be between -90 and 90').max(90),
  lng: z.coerce.number().min(-180, 'Longitude must be between -180 and 180'),
});

const houseRulesSchema = z
  .object({
    checkIn: z.string().trim().max(40).optional(),
    checkOut: z.string().trim().max(40).optional(),
    petsAllowed: z.boolean().optional(),
    smokingAllowed: z.boolean().optional(),
    selfCheckIn: z.boolean().optional(),
    instantBook: z.boolean().optional(),
  })
  .optional();

const safeImageUrl = z
  .string()
  .trim()
  .refine((url) => isSafeHttpUrl(url), 'Each image must be a valid http or https URL');

export const createListingSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  subtitle: z.string().trim().max(140).optional().default(''),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(3000),
  category: z.enum(LISTING_CATEGORIES),
  propertyType: z.enum(PROPERTY_TYPES).optional().default('Entire home'),
  location: locationSchema,
  pricePerNight: z.coerce.number().min(15, 'Minimum price is $15/night').max(100000),
  cleaningFee: z.coerce.number().min(0).max(10000).optional().default(45),
  maxGuests: z.coerce.number().int().min(1).max(24),
  bedrooms: z.coerce.number().int().min(0).max(30),
  beds: z.coerce.number().int().min(1).max(50),
  bathrooms: z.coerce.number().min(0.5).max(30),
  amenities: z.array(z.string().trim().min(1).max(60)).max(50).optional().default([]),
  images: z
    .array(safeImageUrl)
    .min(1, 'At least one valid image URL is required')
    .max(20, 'Maximum 20 images allowed'),
  houseRules: houseRulesSchema,
  distanceLabel: z.string().trim().max(80).optional().default(''),
  availableDatesLabel: z.string().trim().max(80).optional().default('Flexible dates'),
});

export const updateListingSchema = createListingSchema
  .extend({
    isPublished: z.boolean().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  });
