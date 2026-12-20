export const USER_ROLES = ['user', 'host', 'admin'];
export const PUBLIC_REGISTRATION_ROLES = ['user', 'host'];

export const BOOKING_STATUSES = ['confirmed', 'cancelled', 'completed'];

export const LISTING_CATEGORIES = [
  'Beachfront',
  'Cabins',
  'Amazing Views',
  'Luxe',
  'Pools',
  'Countryside',
  'Design',
  'Trending',
  'Tiny Homes',
  'Treehouses',
  'Islands',
  'Skiing',
  'Lakeside',
  'City',
];

export const PROPERTY_TYPES = [
  'Entire home',
  'Villa',
  'Cabin',
  'Apartment',
  'Tiny home',
  'Treehouse',
  'Chalet',
  'Loft',
  'Cottage',
  'Boutique suite',
];

export const CHECK_IN_TIMES = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '06:00 PM',
  '08:00 PM',
];

export const CHECK_OUT_TIMES = [
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
];

export const MAX_BOOKING_NIGHTS = 60;
export const DEFAULT_SERVICE_FEE_RATE = 0.14;
export const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,128}$/;
export const STRONG_PASSWORD_MESSAGE =
  'Password must be 8-128 characters and include uppercase, lowercase, number, and special character.';
