import express from 'express';
import { getWishlist, toggleWishlist } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validateObjectId } from '../middleware/validate.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/wishlist', getWishlist);
router.post('/wishlist/:listingId', validateObjectId('listingId'), toggleWishlist);

export default router;
