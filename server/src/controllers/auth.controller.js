import bcrypt from 'bcryptjs';
import User, { DUMMY_PASSWORD_HASH } from '../models/User.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signAccessToken,
} from '../services/token.service.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, bio, role, isHost } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  // Public registration can only create 'user' or 'host' accounts (never 'admin')
  const assignedRole = role === 'host' || isHost ? 'host' : 'user';

  const user = await User.create({
    name,
    email,
    password,
    bio: bio || '',
    role: assignedRole,
    isHost: assignedRole === 'host',
    lastLoginAt: new Date(),
  });

  const token = signAccessToken(user);
  setAuthCookie(res, token);

  res.status(201).json({ user: user.toSafeObject() });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select(
    '+password +loginAttempts +lockUntil +tokenVersion'
  );

  // Constant-time guard against timing-based email enumeration
  if (!user) {
    await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.isActive === false) {
    throw new AppError('This account has been deactivated. Contact support.', 403);
  }

  if (user.isLocked) {
    const minutesLeft = Math.max(
      1,
      Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000)
    );
    throw new AppError(
      `Account temporarily locked due to multiple failed attempts. Try again in ${minutesLeft} minute(s).`,
      423
    );
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    await user.registerFailedLogin();
    throw new AppError('Invalid email or password.', 401);
  }

  await user.resetLoginSecurity();

  const token = signAccessToken(user);
  setAuthCookie(res, token);

  res.json({ user: user.toSafeObject() });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Signed out successfully.' });
});

export const logoutAll = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
  clearAuthCookie(res);
  res.json({ message: 'Signed out from all sessions.' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, avatar } = req.body;
  if (name !== undefined) req.user.name = name;
  if (bio !== undefined) req.user.bio = bio;
  if (avatar !== undefined) req.user.avatar = avatar;
  await req.user.save();
  res.json({ user: req.user.toSafeObject() });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from your current password.', 400);
  }

  const user = await User.findById(req.user._id).select('+password +tokenVersion');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 401);
  }

  user.password = newPassword;
  await user.save(); // Pre-save hook hashes with bcrypt(12), updates passwordChangedAt, increments tokenVersion

  const token = signAccessToken(user);
  setAuthCookie(res, token);

  res.json({
    message: 'Password updated successfully. Other sessions have been signed out.',
    user: user.toSafeObject(),
  });
});

export const becomeHost = asyncHandler(async (req, res) => {
  if (req.user.role === 'user') {
    req.user.role = 'host';
  }
  req.user.isHost = true;
  await req.user.save();

  // Issue fresh token reflecting updated role claim
  const token = signAccessToken(req.user);
  setAuthCookie(res, token);

  res.json({ user: req.user.toSafeObject() });
});
