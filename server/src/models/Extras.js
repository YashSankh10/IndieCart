const mongoose = require('mongoose');

const groupPurchaseSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    title: { type: String, required: true },
    discountPercent: { type: Number, required: true, min: 5, max: 60 },
    targetQuantity: { type: Number, required: true, min: 2 },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    deadline: { type: Date, required: true },
    rules: {
      type: String,
      default: 'No payment charged until target quantity is reached. Full cancellation available before lock-in.',
    },
    status: { type: String, enum: ['ACTIVE', 'UNLOCKED', 'EXPIRED'], default: 'ACTIVE' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const loyaltyTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    points: { type: Number, required: true },
    type: { type: String, enum: ['EARNED', 'REDEEMED', 'BONUS'], required: true },
    reason: { type: String, required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  },
  { timestamps: true }
);

const collaborativeCollectionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    subtitle: { type: String, default: '' },
    accentColor: { type: String, default: '#9B72FF' },
    coverImage: { type: String, default: '' },
    stores: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Store' }],
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    isFeatured: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const platformContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    heroHeadline: { type: String, default: "GOOD THINGS AREN'T ALWAYS MAINSTREAM." },
    heroSubcopy: {
      type: String,
      default: 'Discover independent brands, one-of-a-kind finds and products made with a little more personality.',
    },
    campaignBannerText: { type: String, default: 'The Weekend Edit is live — curated small-batch drops from 6 indie makers.' },
    campaignBannerAccent: { type: String, default: '#E9F45B' },
    campaignBannerActive: { type: Boolean, default: true },
    featuredStoreSlugs: [{ type: String }],
    trendingCategories: [{ type: String }],
    sponsoredPlacementLabel: { type: String, default: 'Featured Maker' },
  },
  { timestamps: true }
);

module.exports = {
  GroupPurchase: mongoose.model('GroupPurchase', groupPurchaseSchema),
  LoyaltyTransaction: mongoose.model('LoyaltyTransaction', loyaltyTransactionSchema),
  CollaborativeCollection: mongoose.model('CollaborativeCollection', collaborativeCollectionSchema),
  PlatformContent: mongoose.model('PlatformContent', platformContentSchema),
};
