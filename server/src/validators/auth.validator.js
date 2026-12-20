import { z } from 'zod';
import {
  PUBLIC_REGISTRATION_ROLES,
  STRONG_PASSWORD_MESSAGE,
  STRONG_PASSWORD_REGEX,
} from '../constants/index.js';
import { isSafeHttpUrl } from '../utils/security.js';

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name cannot exceed 80 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .max(120, 'Email cannot exceed 120 characters'),
  password: z
    .string({ required_error: 'Password is required' })
    .regex(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE),
  bio: z.string().trim().max(500, 'Bio cannot exceed 500 characters').optional(),
  role: z.enum(PUBLIC_REGISTRATION_ROLES).optional(),
  isHost: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    .max(128, 'Invalid credentials'),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name cannot exceed 80 characters')
    .optional(),
  bio: z.string().trim().max(500, 'Bio cannot exceed 500 characters').optional(),
  avatar: z
    .string()
    .trim()
    .refine((val) => !val || isSafeHttpUrl(val), 'Avatar must be a valid http/https URL')
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: 'Current password is required' })
    .min(1, 'Current password is required')
    .max(128),
  newPassword: z
    .string({ required_error: 'New password is required' })
    .regex(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE),
});
