const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, unique: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    makerStory: { type: String, default: '' },
    logo: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    accentColor: { type: String, default: '#FF4FA3' },
    category: { type: String, required: true, index: true },
    aesthetics: [{ type: String, index: true }],
    locationCity: { type: String, default: 'Mumbai', index: true },
    instagramUrl: { type: String, default: '' },
    collections: [
      {
        name: { type: String, required: true },
        description: { type: String, default: '' },
      },
    ],
    followerCount: { type: Number, default: 0, min: 0 },
    visitCount: { type: Number, default: 0, min: 0 },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isHiddenGem: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

storeSchema.index({ name: 'text', description: 'text', tagline: 'text', category: 'text' });

module.exports = mongoose.model('Store', storeSchema);
