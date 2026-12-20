import Listing from '../models/Listing.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { LISTING_CATEGORIES, PROPERTY_TYPES } from '../constants/index.js';
import { escapeRegex } from '../utils/security.js';
import { setAuthCookie, signAccessToken } from '../services/token.service.js';

const MAX_LISTINGS_PER_HOST = 20;

function parsePositiveNumber(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export const getListingsMeta = asyncHandler(async (_req, res) => {
  const [amenitiesAgg, priceRange] = await Promise.all([
    Listing.aggregate([
      { $match: { isPublished: true } },
      { $unwind: '$amenities' },
      { $group: { _id: '$amenities', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Listing.aggregate([
      { $match: { isPublished: true } },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$pricePerNight' },
          maxPrice: { $max: '$pricePerNight' },
        },
      },
    ]),
  ]);

  res.json({
    categories: LISTING_CATEGORIES,
    propertyTypes: PROPERTY_TYPES,
    amenities: amenitiesAgg.map((a) => a._id),
    priceBounds: priceRange[0]
      ? { min: priceRange[0].minPrice, max: priceRange[0].maxPrice }
      : { min: 50, max: 1000 },
  });
});

export const getMyListings = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ host: req.user._id }).sort({ createdAt: -1 });
  res.json({ listings });
});

export const getListings = asyncHandler(async (req, res) => {
  const q = req.sanitizedQuery || req.query;
  const filter = { isPublished: true };

  if (typeof q.category === 'string' && q.category !== 'All' && LISTING_CATEGORIES.includes(q.category)) {
    filter.category = q.category;
  }

  if (typeof q.propertyType === 'string' && q.propertyType !== 'All' && PROPERTY_TYPES.includes(q.propertyType)) {
    filter.propertyType = q.propertyType;
  }

  if (typeof q.q === 'string' && q.q.trim()) {
    const escaped = escapeRegex(q.q.trim().slice(0, 100));
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { title: regex },
      { subtitle: regex },
      { 'location.city': regex },
      { 'location.state': regex },
      { 'location.country': regex },
      { 'location.region': regex },
      { category: regex },
    ];
  }

  const minPrice = parsePositiveNumber(q.minPrice);
  const maxPrice = parsePositiveNumber(q.maxPrice);
  if (minPrice !== null || maxPrice !== null) {
    filter.pricePerNight = {};
    if (minPrice !== null) filter.pricePerNight.$gte = minPrice;
    if (maxPrice !== null) filter.pricePerNight.$lte = maxPrice;
  }

  const guests = parsePositiveNumber(q.guests);
  const bedrooms = parsePositiveNumber(q.bedrooms);
  const beds = parsePositiveNumber(q.beds);
  const bathrooms = parsePositiveNumber(q.bathrooms);
  if (guests !== null) filter.maxGuests = { $gte: guests };
  if (bedrooms !== null) filter.bedrooms = { $gte: bedrooms };
  if (beds !== null) filter.beds = { $gte: beds };
  if (bathrooms !== null) filter.bathrooms = { $gte: bathrooms };
  if (q.guestFavorite === 'true') filter.guestFavorite = true;

  if (q.amenities) {
    const list = (Array.isArray(q.amenities) ? q.amenities : String(q.amenities).split(','))
      .filter((s) => typeof s === 'string')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    if (list.length > 0) {
      filter.amenities = { $all: list };
    }
  }

  if (typeof q.checkIn === 'string' && typeof q.checkOut === 'string') {
    const start = new Date(q.checkIn);
    const end = new Date(q.checkOut);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start) {
      const overlapping = await Booking.find({
        status: 'confirmed',
        checkIn: { $lt: end },
        checkOut: { $gt: start },
      }).distinct('listing');
      if (overlapping.length > 0) {
        filter._id = { $nin: overlapping };
      }
    }
  }

  const sortMap = {
    recommended: { guestFavorite: -1, rating: -1, createdAt: -1 },
    price_asc: { pricePerNight: 1 },
    price_desc: { pricePerNight: -1 },
    rating: { rating: -1, reviewCount: -1 },
    newest: { createdAt: -1 },
  };
  const sortSpec = sortMap[q.sort] || sortMap.recommended;

  const pageNum = Math.max(1, Math.floor(Number(q.page) || 1));
  const limitNum = Math.min(50, Math.max(1, Math.floor(Number(q.limit) || 24)));
  const skip = (pageNum - 1) * limitNum;

  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .populate('host', 'name avatar superhost joinedYear')
      .sort(sortSpec)
      .skip(skip)
      .limit(limitNum),
    Listing.countDocuments(filter),
  ]);

  res.json({
    listings,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

export const getListingById = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate(
    'host',
    'name avatar bio superhost joinedYear isHost'
  );
  if (!listing) {
    throw new AppError('Listing not found.', 404);
  }

  const isOwner = req.user && listing.host && listing.host._id.equals(req.user._id);
  const isAdmin = req.user?.role === 'admin';
  if (!listing.isPublished && !isOwner && !isAdmin) {
    throw new AppError('Listing not found.', 404);
  }

  const [reviews, bookedRanges] = await Promise.all([
    Review.find({ listing: listing._id })
      .populate('author', 'name avatar joinedYear')
      .sort({ createdAt: -1 }),
    Booking.find({
      listing: listing._id,
      status: 'confirmed',
      checkOut: { $gte: new Date() },
    }).select('checkIn checkOut'),
  ]);

  res.json({
    listing,
    reviews,
    bookedDates: bookedRanges.map((b) => ({
      checkIn: b.checkIn,
      checkOut: b.checkOut,
    })),
  });
});

export const createListing = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    const ownedCount = await Listing.countDocuments({ host: req.user._id });
    if (ownedCount >= MAX_LISTINGS_PER_HOST) {
      throw new AppError(
        `You can publish up to ${MAX_LISTINGS_PER_HOST} listings per account.`,
        429
      );
    }
  }

  // Explicit allowlist from Zod-validated body — prevents mass assignment of rating, guestFavorite, serviceFeeRate, etc.
  const {
    title,
    subtitle,
    description,
    category,
    propertyType,
    location,
    pricePerNight,
    cleaningFee,
    maxGuests,
    bedrooms,
    beds,
    bathrooms,
    amenities,
    images,
    houseRules,
    distanceLabel,
    availableDatesLabel,
  } = req.body;

  const uniqueImages = [...new Set(images)];
  const uniqueAmenities = [...new Set(amenities || [])];

  const listing = await Listing.create({
    host: req.user._id,
    title,
    subtitle,
    description,
    category,
    propertyType,
    location,
    pricePerNight,
    cleaningFee,
    maxGuests,
    bedrooms,
    beds,
    bathrooms,
    amenities: uniqueAmenities,
    images: uniqueImages,
    houseRules,
    distanceLabel,
    availableDatesLabel,
    isPublished: true,
    guestFavorite: false,
    rating: 0,
    reviewCount: 0,
  });

  if (!req.user.isHost) {
    req.user.isHost = true;
    if (req.user.role === 'user') req.user.role = 'host';
    await req.user.save();
    const token = signAccessToken(req.user);
    setAuthCookie(res, token);
  }

  const populated = await Listing.findById(listing._id).populate(
    'host',
    'name avatar superhost joinedYear'
  );
  res.status(201).json({ listing: populated });
});

export const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new AppError('Listing not found.', 404);
  }
  if (!listing.host.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You can only edit your own listings.', 403);
  }

  const allowedFields = [
    'title',
    'subtitle',
    'description',
    'category',
    'propertyType',
    'location',
    'pricePerNight',
    'cleaningFee',
    'maxGuests',
    'bedrooms',
    'beds',
    'bathrooms',
    'amenities',
    'images',
    'houseRules',
    'distanceLabel',
    'availableDatesLabel',
    'isPublished',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === 'images' || field === 'amenities') {
        listing[field] = [...new Set(req.body[field])];
      } else {
        listing[field] = req.body[field];
      }
    }
  }

  await listing.save();
  res.json({ listing });
});

export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new AppError('Listing not found.', 404);
  }
  if (!listing.host.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You can only delete your own listings.', 403);
  }

  await Promise.all([
    Review.deleteMany({ listing: listing._id }),
    Booking.deleteMany({ listing: listing._id }),
    listing.deleteOne(),
  ]);

  res.json({ message: 'Listing deleted successfully.' });
});
