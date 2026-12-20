import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildDailyBreakdown } from '../utils/pricing.js';
import { DEFAULT_SERVICE_FEE_RATE, MAX_BOOKING_NIGHTS } from '../constants/index.js';

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate({
      path: 'listing',
      select: 'title location images pricePerNight rating propertyType category',
      populate: { path: 'host', select: 'name avatar superhost' },
    })
    .sort({ createdAt: -1 });
  res.json({ bookings });
});

export const getHostBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ host: req.user._id })
    .populate('listing', 'title location images pricePerNight')
    .populate('guest', 'name email avatar joinedYear role')
    .sort({ checkIn: 1 });
  res.json({ bookings });
});

export const createBooking = asyncHandler(async (req, res) => {
  const {
    listingId,
    checkIn,
    checkOut,
    days,
    checkInTime,
    checkOutTime,
    guests,
    specialRequest,
  } = req.body;

  if (!checkOut && !days) {
    throw new AppError('Please choose check-in date and stay duration.', 400);
  }

  const listing = await Listing.findById(listingId);
  if (!listing || !listing.isPublished) {
    throw new AppError('Residence not found or currently unavailable.', 404);
  }

  if (listing.host.equals(req.user._id)) {
    throw new AppError('Hosts cannot book their own listing.', 400);
  }

  if (req.user.role !== 'admin') {
    const activeCount = await Booking.countDocuments({
      guest: req.user._id,
      status: 'confirmed',
      checkOut: { $gte: new Date() },
    });
    if (activeCount >= 10) {
      throw new AppError(
        'You have reached the maximum of 10 active upcoming reservations.',
        429
      );
    }
  }

  const start = new Date(checkIn);
  if (Number.isNaN(start.getTime())) {
    throw new AppError('Invalid check-in date.', 400);
  }

  let end;
  if (checkOut) {
    end = new Date(checkOut);
  } else {
    end = new Date(start);
    end.setUTCDate(end.getUTCDate() + Math.max(1, Number(days) || 1));
  }

  if (Number.isNaN(end.getTime())) {
    throw new AppError('Invalid check-out date.', 400);
  }

  const todayUTC = new Date();
  todayUTC.setUTCHours(0, 0, 0, 0);
  const startUTC = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const endUTC = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));

  if (startUTC < todayUTC) {
    throw new AppError('Check-in date cannot be in the past.', 400);
  }
  if (endUTC <= startUTC) {
    throw new AppError('Check-out date must be after check-in date.', 400);
  }

  const requestedNights = Math.round((endUTC - startUTC) / (1000 * 60 * 60 * 24));
  if (requestedNights > MAX_BOOKING_NIGHTS) {
    throw new AppError(`Bookings cannot exceed ${MAX_BOOKING_NIGHTS} nights.`, 400);
  }

  const adults = guests.adults ?? 1;
  const children = guests.children ?? 0;
  const infants = guests.infants ?? 0;
  const totalGuests = adults + children;

  if (totalGuests > listing.maxGuests) {
    throw new AppError(`This residence accommodates up to ${listing.maxGuests} guests.`, 400);
  }

  const conflict = await Booking.findOne({
    listing: listing._id,
    status: 'confirmed',
    checkIn: { $lt: endUTC },
    checkOut: { $gt: startUTC },
  });

  if (conflict) {
    throw new AppError(
      'Those dates are already reserved. Please select different dates.',
      409
    );
  }

  const { days: dailyBreakdown, nights, subtotal } = buildDailyBreakdown(
    startUTC,
    endUTC,
    listing.pricePerNight
  );
  const cleaningFee = listing.cleaningFee;
  const serviceFee = Math.round(subtotal * (listing.serviceFeeRate || DEFAULT_SERVICE_FEE_RATE));
  const totalPrice = subtotal + cleaningFee + serviceFee;
  const confirmationCode = `PS-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${new Date().getUTCFullYear()}`;

  const booking = await Booking.create({
    listing: listing._id,
    guest: req.user._id,
    host: listing.host,
    checkIn: startUTC,
    checkOut: endUTC,
    checkInTime,
    checkOutTime,
    guests: { adults, children, infants },
    totalGuests,
    nights,
    pricePerNight: listing.pricePerNight,
    dailyBreakdown,
    subtotal,
    cleaningFee,
    serviceFee,
    totalPrice,
    specialRequest,
    confirmationCode,
    status: 'confirmed',
  });

  const populated = await Booking.findById(booking._id).populate(
    'listing',
    'title location images pricePerNight rating propertyType'
  );

  res.status(201).json({ booking: populated });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  const isAllowed =
    booking.guest.equals(req.user._id) ||
    booking.host.equals(req.user._id) ||
    req.user.role === 'admin';
  if (!isAllowed) {
    throw new AppError('Not authorized to cancel this reservation.', 403);
  }

  if (booking.status === 'cancelled') {
    throw new AppError('Reservation is already cancelled.', 400);
  }

  booking.status = 'cancelled';
  await booking.save();

  res.json({ booking });
});
