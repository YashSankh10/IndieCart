const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    size: { type: String, default: '' },
    color: { type: String, default: '' },
    priceDelta: { type: Number, default: 0 },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String, default: '' },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 1 },
    originalPrice: { type: Number, default: 0 },
    images: [{ type: String, required: true }],
    category: { type: String, required: true, index: true },
    aesthetics: [{ type: String, index: true }],
    tags: [{ type: String, index: true }],
    collectionName: { type: String, default: '' },
    variants: [variantSchema],
    stock: { type: Number, required: true, default: 10, min: 0 },
    isHandmade: { type: Boolean, default: false, index: true },
    isCustomised: { type: Boolean, default: false, index: true },
    isVintage: { type: Boolean, default: false, index: true },
    isLimitedEdition: { type: Boolean, default: false, index: true },
    isOneOfOne: { type: Boolean, default: false, index: true },
    isSoldOut: { type: Boolean, default: false, index: true },
    fulfilmentType: {
      type: String,
      enum: ['READY_TO_SHIP', 'MADE_TO_ORDER'],
      default: 'READY_TO_SHIP',
      index: true,
    },
    estimatedDispatchDays: { type: Number, default: 3 },
    customisationPrompt: { type: String, default: '' },
    shippingNote: { type: String, default: 'Ships pan-India in plastic-free packaging.' },
    status: {
      type: String,
      enum: ['ACTIVE', 'DRAFT', 'SUSPENDED', 'ARCHIVED'],
      default: 'ACTIVE',
      index: true,
    },
    reportedCount: { type: Number, default: 0 },
    reportReasons: [{ type: String }],
    viewsCount: { type: Number, default: 0, min: 0 },
    wishlistCount: { type: Number, default: 0, min: 0 },
    cartAddCount: { type: Number, default: 0, min: 0 },
    purchaseCount: { type: Number, default: 0, min: 0 },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    locationCity: { type: String, default: 'Mumbai', index: true },
    isTrending: { type: Boolean, default: false, index: true },
    isFreshFind: { type: Boolean, default: false, index: true },
    isJustDropped: { type: Boolean, default: false, index: true },
    isPreLaunch: { type: Boolean, default: false },
    preLaunchInterestCount: { type: Number, default: 0 },
    preLaunchVotes: { type: Number, default: 0 },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', category: 'text', tags: 'text' });

productSchema.virtual('discountPercent').get(function () {
  if (!this.originalPrice || this.originalPrice <= this.price) return 0;
  return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
