const mongoose = require('mongoose');

const creatorProfileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    handle: { type: String, required: true, unique: true },
    niche: { type: String, required: true },
    city: { type: String, default: 'Mumbai' },
    followers: { type: Number, default: 0 },
    engagementRate: { type: Number, default: 4.5 },
    avatar: { type: String, default: '' },
    socialUrl: { type: String, default: '' },
    bio: { type: String, default: '' },
    startingFee: { type: Number, default: 2500 },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const collaborationSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'CreatorProfile', default: null },
    title: { type: String, required: true },
    description: { type: String, required: true },
    deliverables: { type: String, default: '2 Reels + 3 Stories' },
    budget: { type: Number, default: 3500 },
    referralCode: { type: String, default: '' },
    status: { type: String, enum: ['OPEN', 'APPLIED', 'ACTIVE', 'COMPLETED'], default: 'OPEN' },
    clicks: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = {
  CreatorProfile: mongoose.model('CreatorProfile', creatorProfileSchema),
  Collaboration: mongoose.model('Collaboration', collaborationSchema),
};
