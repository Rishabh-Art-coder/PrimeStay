import mongoose from 'mongoose';
import { BOOKING_STATUSES } from '../constants/index.js';

const dailyRateSchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true },
    date: { type: String, required: true },
    label: { type: String, required: true },
    dayType: { type: String, enum: ['weekday', 'weekend'], default: 'weekday' },
    rate: { type: Number, required: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
      index: true,
    },
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
      required: true,
    },
    checkInTime: {
      type: String,
      default: '02:00 PM',
    },
    checkOutTime: {
      type: String,
      default: '11:00 AM',
    },
    guests: {
      adults: { type: Number, required: true, min: 1 },
      children: { type: Number, default: 0, min: 0 },
      infants: { type: Number, default: 0, min: 0 },
    },
    totalGuests: {
      type: Number,
      required: true,
      min: 1,
    },
    nights: {
      type: Number,
      required: true,
      min: 1,
      max: 60,
    },
    pricePerNight: {
      type: Number,
      required: true,
      min: 0,
    },
    dailyBreakdown: {
      type: [dailyRateSchema],
      default: [],
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    cleaningFee: {
      type: Number,
      required: true,
      min: 0,
    },
    serviceFee: {
      type: Number,
      required: true,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    specialRequest: {
      type: String,
      maxlength: 500,
      default: '',
    },
    confirmationCode: {
      type: String,
      unique: true,
      required: true,
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

bookingSchema.index({ listing: 1, status: 1, checkIn: 1, checkOut: 1 });

export default mongoose.model('Booking', bookingSchema);
