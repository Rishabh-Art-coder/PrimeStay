import Listing from '../models/Listing.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getWishlist = asyncHandler(async (req, res) => {
  await req.user.populate({
    path: 'wishlist',
    match: { isPublished: true },
    populate: { path: 'host', select: 'name avatar superhost' },
  });
  const listings = (req.user.wishlist || []).filter(Boolean);
  res.json({ listings });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  const exists = await Listing.exists({ _id: listingId, isPublished: true });
  if (!exists) {
    throw new AppError('Listing not found.', 404);
  }

  const currentIds = (req.user.wishlist || []).map((id) => id.toString());
  const idx = currentIds.indexOf(listingId);
  let saved = false;

  if (idx === -1) {
    req.user.wishlist.push(listingId);
    saved = true;
  } else {
    req.user.wishlist.splice(idx, 1);
    saved = false;
  }

  await req.user.save();
  res.json({
    saved,
    wishlist: req.user.wishlist.map((id) => id.toString()),
  });
});
