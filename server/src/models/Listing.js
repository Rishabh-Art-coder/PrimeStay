import mongoose from 'mongoose';
import {
  DEFAULT_SERVICE_FEE_RATE,
  LISTING_CATEGORIES,
  PROPERTY_TYPES,
} from '../constants/index.js';
import { isSafeHttpUrl } from '../utils/security.js';

export { LISTING_CATEGORIES, PROPERTY_TYPES };

const listingSchema = new mongoose.Schema(
  {
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 3000,
    },
    category: {
      type: String,
      required: true,
      enum: LISTING_CATEGORIES,
      index: true,
    },
    propertyType: {
      type: String,
      default: 'Entire home',
      enum: PROPERTY_TYPES,
    },
    location: {
      address: { type: String, default: '', maxlength: 200 },
      city: { type: String, required: true, trim: true, maxlength: 80, index: true },
      state: { type: String, default: '', trim: true, maxlength: 80 },
      country: { type: String, required: true, trim: true, maxlength: 80, index: true },
      region: { type: String, default: '', maxlength: 80 },
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [15, 'Minimum price is $15/night'],
      max: [100000, 'Price per night exceeds maximum allowed'],
    },
    cleaningFee: {
      type: Number,
      default: 45,
      min: 0,
      max: 10000,
    },
    serviceFeeRate: {
      type: Number,
      default: DEFAULT_SERVICE_FEE_RATE,
      min: 0,
      max: 0.35,
    },
    maxGuests: {
      type: Number,
      required: true,
      min: 1,
      max: 24,
    },
    bedrooms: {
      type: Number,
      required: true,
      min: 0,
      max: 30,
    },
    beds: {
      type: Number,
      required: true,
      min: 1,
      max: 50,
    },
    bathrooms: {
      type: Number,
      required: true,
      min: 0.5,
      max: 30,
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) &&
          arr.length >= 1 &&
          arr.length <= 20 &&
          arr.every((url) => isSafeHttpUrl(url)),
        message: 'Provide 1 to 20 valid http/https image URLs',
      },
    },
    highlights: [
      {
        title: { type: String, maxlength: 80 },
        description: { type: String, maxlength: 200 },
        icon: { type: String, maxlength: 40 },
      },
    ],
    houseRules: {
      checkIn: { type: String, default: '3:00 PM' },
      checkOut: { type: String, default: '11:00 AM' },
      petsAllowed: { type: Boolean, default: false },
      smokingAllowed: { type: Boolean, default: false },
      selfCheckIn: { type: Boolean, default: true },
      instantBook: { type: Boolean, default: true },
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    guestFavorite: {
      type: Boolean,
      default: false,
    },
    distanceLabel: {
      type: String,
      default: '',
      maxlength: 80,
    },
    availableDatesLabel: {
      type: String,
      default: 'Flexible dates',
      maxlength: 80,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

listingSchema.index({
  title: 'text',
  description: 'text',
  'location.city': 'text',
  'location.country': 'text',
  'location.state': 'text',
  category: 'text',
});

export default mongoose.model('Listing', listingSchema);
