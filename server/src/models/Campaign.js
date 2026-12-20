const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ['SEASONAL', 'LIMITED_TIME', 'FOLLOWER_EXCLUSIVE', 'RESTOCK', 'COUPON_PUSH'],
      default: 'SEASONAL',
    },
    description: { type: String, default: '' },
    couponCode: { type: String, default: '' },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
    eligibleCategories: [{ type: String }],
    redemptions: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 },
    status: { type: String, enum: ['ACTIVE', 'SCHEDULED', 'ENDED'], default: 'ACTIVE' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Campaign', campaignSchema);
