import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    subRatings: {
      cleanliness: { type: Number, min: 1, max: 5, default: 5 },
      accuracy: { type: Number, min: 1, max: 5, default: 5 },
      checkIn: { type: Number, min: 1, max: 5, default: 5 },
      communication: { type: Number, min: 1, max: 5, default: 5 },
      location: { type: Number, min: 1, max: 5, default: 5 },
      value: { type: Number, min: 1, max: 5, default: 5 },
    },
    comment: {
      type: String,
      required: [true, 'Please share a few words about your stay'],
      trim: true,
      maxlength: 1200,
    },
  },
  { timestamps: true }
);

// Prevent review spamming: at most one review per user per listing
reviewSchema.index({ listing: 1, author: 1 }, { unique: true });

reviewSchema.statics.recomputeListingRating = async function (listingId) {
  const stats = await this.aggregate([
    { $match: { listing: new mongoose.Types.ObjectId(listingId) } },
    {
      $group: {
        _id: '$listing',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const Listing = mongoose.model('Listing');
  if (stats.length > 0) {
    await Listing.findByIdAndUpdate(listingId, {
      rating: Math.round(stats[0].avgRating * 100) / 100,
      reviewCount: stats[0].count,
    });
  } else {
    await Listing.findByIdAndUpdate(listingId, {
      rating: 0,
      reviewCount: 0,
    });
  }
};

reviewSchema.post('save', async function () {
  await this.constructor.recomputeListingRating(this.listing);
});

reviewSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    await doc.constructor.recomputeListingRating(doc.listing);
  }
});

export default mongoose.model('Review', reviewSchema);
