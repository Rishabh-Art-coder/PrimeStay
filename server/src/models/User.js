import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import env from '../config/env.js';
import { USER_ROLES } from '../constants/index.js';
import { isSafeHttpUrl } from '../utils/security.js';

// Precomputed dummy hash used to prevent timing-based user enumeration on login
export const DUMMY_PASSWORD_HASH = bcrypt.hashSync('PrimeStay-Timing-Guard-9!x', 12);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      maxlength: [128, 'Password cannot exceed 128 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'user',
      index: true,
    },
    avatar: {
      type: String,
      default: '',
      validate: {
        validator: (val) => !val || isSafeHttpUrl(val),
        message: 'Avatar must be a valid http or https URL',
      },
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
    isHost: {
      type: Boolean,
      default: false,
    },
    superhost: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },
    passwordChangedAt: {
      type: Date,
      select: false,
    },
    loginAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    lockUntil: {
      type: Date,
      default: null,
      select: false,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Listing',
      },
    ],
    joinedYear: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.tokenVersion;
        delete ret.loginAttempts;
        delete ret.lockUntil;
        delete ret.passwordChangedAt;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.virtual('isLocked').get(function () {
  return Boolean(this.lockUntil && this.lockUntil.getTime() > Date.now());
});

userSchema.pre('save', async function () {
  if (this.role === 'host' || this.role === 'admin') {
    this.isHost = true;
  } else if (this.isHost && this.role === 'user') {
    this.role = 'host';
  }

  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(env.BCRYPT_SALT_ROUNDS);
  this.password = await bcrypt.hash(this.password, salt);

  if (!this.isNew) {
    // Subtract 1s so tokens issued right after a password change remain valid
    this.passwordChangedAt = new Date(Date.now() - 1000);
    this.tokenVersion = (this.tokenVersion || 0) + 1;
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (typeof candidatePassword !== 'string' || !this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.changedPasswordAfter = function (jwtIssuedAtSeconds) {
  if (!this.passwordChangedAt || !jwtIssuedAtSeconds) return false;
  const changedTimestamp = Math.floor(this.passwordChangedAt.getTime() / 1000);
  return jwtIssuedAtSeconds < changedTimestamp;
};

userSchema.methods.registerFailedLogin = async function () {
  const attempts = (this.loginAttempts || 0) + 1;
  const updates = { loginAttempts: attempts };
  if (attempts >= env.MAX_LOGIN_ATTEMPTS) {
    updates.lockUntil = new Date(Date.now() + env.LOCK_TIME_MINUTES * 60 * 1000);
    updates.loginAttempts = 0;
  }
  await this.updateOne({ $set: updates });
};

userSchema.methods.resetLoginSecurity = async function () {
  await this.updateOne({
    $set: {
      loginAttempts: 0,
      lockUntil: null,
      lastLoginAt: new Date(),
    },
  });
};

userSchema.methods.toSafeObject = function () {
  const effectiveRole = this.role || (this.isHost ? 'host' : 'user');
  return {
    id: this._id,
    _id: this._id,
    name: this.name,
    email: this.email,
    role: effectiveRole,
    avatar: this.avatar,
    bio: this.bio,
    isHost: effectiveRole === 'host' || effectiveRole === 'admin',
    superhost: this.superhost,
    isActive: this.isActive !== false,
    wishlist: (this.wishlist || []).map((id) =>
      typeof id === 'object' && id._id ? id._id.toString() : id.toString()
    ),
    joinedYear: this.joinedYear,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

export default mongoose.model('User', userSchema);
