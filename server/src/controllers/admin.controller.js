import User from '../models/User.js';
import Listing from '../models/Listing.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { BOOKING_STATUSES, USER_ROLES } from '../constants/index.js';

export const getOverview = asyncHandler(async (_req, res) => {
  const [users, listings, bookings, reviewCount, recentReviews] = await Promise.all([
    User.find().select('name email role isHost superhost isActive avatar joinedYear lastLoginAt createdAt'),
    Listing.find()
      .populate('host', 'name email avatar role')
      .select(
        'title location category propertyType pricePerNight bedrooms beds bathrooms maxGuests rating reviewCount isPublished guestFavorite host createdAt'
      ),
    Booking.find()
      .populate('listing', 'title location pricePerNight images')
      .populate('guest', 'name email role')
      .populate('host', 'name email role')
      .sort({ createdAt: -1 }),
    Review.countDocuments(),
    Review.find()
      .populate('author', 'name email avatar role')
      .populate('listing', 'title location')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  const roleCounts = {
    admin: users.filter((u) => u.role === 'admin').length,
    host: users.filter((u) => u.role === 'host').length,
    user: users.filter((u) => u.role === 'user').length,
  };

  const activeUsers = users.filter((u) => u.isActive !== false).length;
  const suspendedUsers = users.length - activeUsers;
  const superhosts = users.filter((u) => u.superhost).length;

  const totalRooms = listings.reduce((sum, l) => sum + (Number(l.bedrooms) || 0), 0);
  const totalBeds = listings.reduce((sum, l) => sum + (Number(l.beds) || 0), 0);
  const totalBathrooms = listings.reduce((sum, l) => sum + (Number(l.bathrooms) || 0), 0);
  const totalGuestCapacity = listings.reduce((sum, l) => sum + (Number(l.maxGuests) || 0), 0);
  const avgNightlyRate = listings.length
    ? Math.round(listings.reduce((sum, l) => sum + (Number(l.pricePerNight) || 0), 0) / listings.length)
    : 0;

  const categoryCountsMap = new Map();
  const stateCountsMap = new Map();
  for (const l of listings) {
    categoryCountsMap.set(l.category, (categoryCountsMap.get(l.category) || 0) + 1);
    const st = l.location?.state || l.location?.city || 'Other';
    stateCountsMap.set(st, (stateCountsMap.get(st) || 0) + 1);
  }
  const categoryBreakdown = [...categoryCountsMap.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  const stateBreakdown = [...stateCountsMap.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const activeOrCompleted = [...confirmedBookings, ...completedBookings];
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');
  const totalRevenue = activeOrCompleted.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const serviceFeeRevenue = activeOrCompleted.reduce((sum, b) => sum + (b.serviceFee || 0), 0);

  const ratedListings = listings.filter((l) => l.rating > 0);
  const avgRating = ratedListings.length
    ? ratedListings.reduce((sum, l) => sum + l.rating, 0) / ratedListings.length
    : 0;

  const publishedListings = listings.filter((l) => l.isPublished).length;

  res.json({
    stats: {
      totalUsers: users.length,
      activeUsers,
      suspendedUsers,
      superhosts,
      roleCounts,
      totalListings: listings.length,
      publishedListings,
      hiddenListings: listings.length - publishedListings,
      featuredListings: listings.filter((l) => l.guestFavorite).length,
      totalRooms,
      totalBeds,
      totalBathrooms: Math.round(totalBathrooms * 10) / 10,
      totalGuestCapacity,
      avgNightlyRate,
      totalBookings: bookings.length,
      confirmedBookings: confirmedBookings.length,
      completedBookings: completedBookings.length,
      cancelledBookings: cancelledBookings.length,
      totalRevenue,
      serviceFeeRevenue,
      totalReviews: reviewCount,
      avgRating: Math.round(avgRating * 100) / 100,
    },
    categoryBreakdown,
    stateBreakdown,
    recentBookings: bookings.slice(0, 8),
    recentReviews,
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const q = req.sanitizedQuery || req.query;
  const filter =
    typeof q.role === 'string' && q.role !== 'all' && USER_ROLES.includes(q.role)
      ? { role: q.role }
      : {};

  const [users, listingCounts, guestBookingStats, hostBookingStats] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }),
    Listing.aggregate([{ $group: { _id: '$host', count: { $sum: 1 } } }]),
    Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: '$guest', count: { $sum: 1 }, spent: { $sum: '$totalPrice' } } },
    ]),
    Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$host',
          count: { $sum: 1 },
          earned: { $sum: { $add: ['$subtotal', '$cleaningFee'] } },
        },
      },
    ]),
  ]);

  const listingMap = new Map(listingCounts.map((i) => [String(i._id), i.count]));
  const guestMap = new Map(guestBookingStats.map((i) => [String(i._id), i]));
  const hostMap = new Map(hostBookingStats.map((i) => [String(i._id), i]));

  const enriched = users.map((u) => {
    const id = String(u._id);
    const guestInfo = guestMap.get(id) || { count: 0, spent: 0 };
    const hostInfo = hostMap.get(id) || { count: 0, earned: 0 };
    return {
      ...u.toSafeObject(),
      listingCount: listingMap.get(id) || 0,
      bookingsMade: guestInfo.count,
      totalSpent: guestInfo.spent,
      hostBookings: hostInfo.count,
      hostEarned: hostInfo.earned,
    };
  });

  res.json({ users: enriched });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role, superhost, isActive } = req.body;
  const user = await User.findById(req.params.id).select('+tokenVersion');
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  let shouldRevokeTokens = false;

  if (role !== undefined) {
    if (user._id.equals(req.user._id) && role !== 'admin') {
      throw new AppError('You cannot remove your own admin role.', 400);
    }
    if (user.role !== role) {
      shouldRevokeTokens = true;
    }
    user.role = role;
    user.isHost = role === 'host' || role === 'admin';
  }

  if (typeof superhost === 'boolean') {
    user.superhost = superhost;
  }

  if (typeof isActive === 'boolean') {
    if (user._id.equals(req.user._id) && !isActive) {
      throw new AppError('You cannot deactivate your own admin account.', 400);
    }
    if (!isActive) shouldRevokeTokens = true;
    user.isActive = isActive;
  }

  if (shouldRevokeTokens) {
    user.tokenVersion = (user.tokenVersion || 0) + 1;
  }

  await user.save();
  res.json({ user: user.toSafeObject() });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    throw new AppError('You cannot delete your own admin account.', 400);
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const hostListingIds = await Listing.find({ host: user._id }).distinct('_id');
  await Promise.all([
    Review.deleteMany({ $or: [{ author: user._id }, { listing: { $in: hostListingIds } }] }),
    Booking.deleteMany({
      $or: [{ guest: user._id }, { host: user._id }, { listing: { $in: hostListingIds } }],
    }),
    Listing.deleteMany({ host: user._id }),
    user.deleteOne(),
  ]);

  res.json({ message: 'User account and associated data removed.' });
});

export const getAdminListings = asyncHandler(async (_req, res) => {
  const [listings, bookingCounts] = await Promise.all([
    Listing.find()
      .populate('host', 'name email role superhost avatar')
      .sort({ createdAt: -1 }),
    Booking.aggregate([
      { $group: { _id: '$listing', count: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
    ]),
  ]);

  const bookingMap = new Map(bookingCounts.map((b) => [String(b._id), b]));

  const enriched = listings.map((l) => {
    const stats = bookingMap.get(String(l._id)) || { count: 0, revenue: 0 };
    return {
      ...l.toObject(),
      bookingCount: stats.count,
      bookingRevenue: stats.revenue,
    };
  });

  res.json({ listings: enriched });
});

export const toggleListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new AppError('Listing not found.', 404);
  }
  if (typeof req.body.isPublished === 'boolean') {
    listing.isPublished = req.body.isPublished;
  }
  if (typeof req.body.guestFavorite === 'boolean') {
    listing.guestFavorite = req.body.guestFavorite;
  }
  await listing.save();
  res.json({ listing });
});

export const deleteAdminListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new AppError('Listing not found.', 404);
  }
  await Promise.all([
    Review.deleteMany({ listing: listing._id }),
    Booking.deleteMany({ listing: listing._id }),
    listing.deleteOne(),
  ]);
  res.json({ message: 'Listing removed by admin.' });
});

export const getAdminBookings = asyncHandler(async (req, res) => {
  const q = req.sanitizedQuery || req.query;
  const filter =
    typeof q.status === 'string' && q.status !== 'all' && BOOKING_STATUSES.includes(q.status)
      ? { status: q.status }
      : {};

  const bookings = await Booking.find(filter)
    .populate('listing', 'title location images pricePerNight')
    .populate('guest', 'name email role')
    .populate('host', 'name email role')
    .sort({ createdAt: -1 });

  res.json({ bookings });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  )
    .populate('listing', 'title location images pricePerNight')
    .populate('guest', 'name email role')
    .populate('host', 'name email role');

  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  res.json({ booking });
});

export const revokeUserSessions = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('+tokenVersion');
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  if (user._id.equals(req.user._id)) {
    throw new AppError('Use logout-all to sign out your own active session.', 400);
  }
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  user.loginAttempts = 0;
  user.lockUntil = null;
  await user.save();
  res.json({ message: `All active sessions revoked for ${user.name}.` });
});

export const getAdminReviews = asyncHandler(async (_req, res) => {
  const reviews = await Review.find()
    .populate('author', 'name email avatar role')
    .populate('listing', 'title location images')
    .sort({ createdAt: -1 });
  res.json({ reviews });
});

export const deleteAdminReview = asyncHandler(async (req, res) => {
  const review = await Review.findOneAndDelete({ _id: req.params.id });
  if (!review) {
    throw new AppError('Review not found.', 404);
  }
  res.json({ message: 'Review removed and residence rating updated.' });
});
