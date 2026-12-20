import express from 'express';
import {
  becomeHost,
  changePassword,
  getMe,
  login,
  logout,
  logoutAll,
  register,
  updateProfile,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authLimiter, writeLimiter } from '../middleware/rateLimiter.middleware.js';
import { noCacheForAuth } from '../middleware/security.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/auth.validator.js';

const router = express.Router();

router.use(noCacheForAuth);

router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.post('/logout-all', protect, logoutAll);

router.get('/me', protect, getMe);
router.put('/profile', protect, writeLimiter, validateBody(updateProfileSchema), updateProfile);
router.put('/password', protect, authLimiter, validateBody(changePasswordSchema), changePassword);
router.post('/become-host', protect, writeLimiter, becomeHost);

export default router;
