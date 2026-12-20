import env from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Listing from '../models/Listing.js';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import { buildDailyBreakdown } from '../utils/pricing.js';
import { DEFAULT_SERVICE_FEE_RATE } from '../constants/index.js';
import { SEED_USERS, SEED_LISTINGS, SEED_REVIEWS } from './seedData.js';

async function createSampleBooking({
  listing,
  guest,
  offsetDays,
  stayDays,
  checkInTime,
  checkOutTime,
  adults,
  note,
  code,
  status = 'confirmed',
}) {
  const start = new Date();
  start.setUTCDate(start.getUTCDate() + offsetDays);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + stayDays);

  const { days: dailyBreakdown, nights, subtotal } = buildDailyBreakdown(
    start,
    end,
    listing.pricePerNight
  );
  const serviceFee = Math.round(subtotal * (listing.serviceFeeRate || DEFAULT_SERVICE_FEE_RATE));

  await Booking.create({
    listing: listing._id,
    guest: guest._id,
    host: listing.host,
    checkIn: start,
    checkOut: end,
    checkInTime,
    checkOutTime,
    guests: { adults, children: 0, infants: 0 },
    totalGuests: adults,
    nights,
    pricePerNight: listing.pricePerNight,
    dailyBreakdown,
    subtotal,
    cleaningFee: listing.cleaningFee,
    serviceFee,
    totalPrice: subtotal + listing.cleaningFee + serviceFee,
    specialRequest: note,
    confirmationCode: code,
    status,
  });
}

async function seed() {
  if (env.isProduction && !env.ALLOW_SEED_RESET) {
    throw new Error(
      'Refusing to reset database in production. Set ALLOW_SEED_RESET=true only if you explicitly intend to wipe data.'
    );
  }

  await connectDB();

  console.log('Syncing MongoDB indexes for production readiness...');
  await Promise.all([
    User.syncIndexes(),
    Listing.syncIndexes(),
    Review.syncIndexes(),
    Booking.syncIndexes(),
  ]);

  console.log('Resetting PrimeStay collections...');
  await Promise.all([
    User.deleteMany({}),
    Listing.deleteMany({}),
    Review.deleteMany({}),
    Booking.deleteMany({}),
  ]);

  const seedPassword = process.env.SEED_DEFAULT_PASSWORD || 'PrimeStay@2026';

  console.log('Creating admin, hosts, and travelers (bcrypt hashing enabled)...');
  const createdUsers = [];
  for (const u of SEED_USERS) {
    const isEnvAdmin =
      u.role === 'admin' && env.ADMIN_EMAIL && env.ADMIN_PASSWORD;
    const user = await User.create({
      ...u,
      email: isEnvAdmin ? env.ADMIN_EMAIL : u.email,
      name: isEnvAdmin ? env.ADMIN_NAME || u.name : u.name,
      password: isEnvAdmin ? env.ADMIN_PASSWORD : seedPassword,
    });
    createdUsers.push(user);
  }

  console.log('Creating curated listings...');
  const createdListings = [];
  for (const item of SEED_LISTINGS) {
    const { hostIndex, ...rest } = item;
    const host = createdUsers[hostIndex] || createdUsers[1];
    const listing = await Listing.create({
      ...rest,
      host: host._id,
    });
    createdListings.push(listing);
  }

  console.log('Adding guest reviews (unique author per listing)...');
  const reviewerPool = [
    createdUsers[5], // Aarav
    createdUsers[6], // Neha
    createdUsers[1],
    createdUsers[2],
    createdUsers[3],
    createdUsers[4],
  ];
  for (let i = 0; i < createdListings.length; i++) {
    const listing = createdListings[i];
    const eligible = reviewerPool.filter((u) => !u._id.equals(listing.host));
    const reviewCount = 2 + (i % 3); // 2, 3, or 4 unique reviewers
    for (let r = 0; r < Math.min(reviewCount, eligible.length); r++) {
      const author = eligible[(i + r) % eligible.length];
      const template = SEED_REVIEWS[(i + r) % SEED_REVIEWS.length];
      const clampedRating = Math.min(5, Math.max(4, Math.round(template.rating)));
      await Review.create({
        listing: listing._id,
        author: author._id,
        rating: template.rating,
        subRatings: {
          cleanliness: clampedRating,
          accuracy: 5,
          checkIn: 5,
          communication: 5,
          location: clampedRating,
          value: template.rating >= 4.9 ? 5 : 4,
        },
        comment: template.comment,
      });
    }
  }

  const travelerOne = createdUsers[5]; // Aarav
  const travelerTwo = createdUsers[6]; // Neha

  travelerOne.wishlist = [
    createdListings[0]._id,
    createdListings[5]._id,
    createdListings[12]._id,
  ].filter(Boolean);
  await travelerOne.save();
  travelerTwo.wishlist = [
    createdListings[3]._id,
    createdListings[18]._id,
    createdListings[25]._id,
  ].filter(Boolean);
  await travelerTwo.save();

  await createSampleBooking({
    listing: createdListings[0],
    guest: travelerOne,
    offsetDays: 14,
    stayDays: 4,
    checkInTime: '02:00 PM',
    checkOutTime: '11:00 AM',
    adults: 2,
    note: 'Arriving around 2 PM for a quiet weekend getaway.',
    code: 'PS-INDIA-01',
  });
  await createSampleBooking({
    listing: createdListings[3],
    guest: travelerTwo,
    offsetDays: 24,
    stayDays: 3,
    checkInTime: '03:00 PM',
    checkOutTime: '11:00 AM',
    adults: 4,
    note: 'Family anniversary trip, requesting early check-in if possible.',
    code: 'PS-INDIA-02',
  });
  await createSampleBooking({
    listing: createdListings[Math.min(10, createdListings.length - 1)],
    guest: travelerOne,
    offsetDays: 36,
    stayDays: 5,
    checkInTime: '01:00 PM',
    checkOutTime: '10:00 AM',
    adults: 3,
    note: 'Would love local regional breakfast recommendations.',
    code: 'PS-INDIA-03',
  });

  console.log(
    `Seed complete: ${createdUsers.length} users (1 admin, 4 hosts, 2 guests), ${createdListings.length} listings, 3 bookings.`
  );
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await disconnectDB();
  process.exit(1);
});
