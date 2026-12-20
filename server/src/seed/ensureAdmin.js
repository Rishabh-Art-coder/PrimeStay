import env from '../config/env.js';
import User from '../models/User.js';
import { STRONG_PASSWORD_REGEX } from '../constants/index.js';

/**
 * Ensures the env-configured administrator account exists and stays synced
 * without ever hardcoding admin credentials inside source code.
 */
export async function ensureAdminAccount() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    return null;
  }

  if (!STRONG_PASSWORD_REGEX.test(env.ADMIN_PASSWORD)) {
    throw new Error(
      'ADMIN_PASSWORD in environment must be 8-128 chars with uppercase, lowercase, number, and special character.'
    );
  }

  const existing = await User.findOne({ email: env.ADMIN_EMAIL }).select('+password');

  if (!existing) {
    const admin = await User.create({
      name: env.ADMIN_NAME || 'PrimeStay Admin',
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
      role: 'admin',
      isHost: true,
      superhost: true,
      isActive: true,
      bio: 'Platform Administrator overseeing operations, hosts, travelers, and quality standards.',
      joinedYear: new Date().getUTCFullYear(),
    });
    console.log(`Admin account bootstrapped from env: ${admin.email}`);
    return admin;
  }

  let dirty = false;
  if (existing.role !== 'admin') {
    existing.role = 'admin';
    dirty = true;
  }
  if (!existing.isHost) {
    existing.isHost = true;
    dirty = true;
  }
  if (existing.isActive === false) {
    existing.isActive = true;
    dirty = true;
  }
  const passwordMatches = await existing.comparePassword(env.ADMIN_PASSWORD);
  if (!passwordMatches) {
    existing.password = env.ADMIN_PASSWORD;
    dirty = true;
  }

  if (dirty) {
    await existing.save();
    console.log(`Admin account synced from env: ${existing.email}`);
  } else {
    console.log(`Admin account verified from env: ${existing.email}`);
  }

  return existing;
}
