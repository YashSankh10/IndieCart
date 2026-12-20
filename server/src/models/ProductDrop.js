const mongoose = require('mongoose');

const productDropSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    previewImage: { type: String, required: true },
    priceEstimate: { type: Number, default: 0 },
    limitedQuantity: { type: Number, default: 20, min: 1 },
    launchDate: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['UPCOMING', 'LIVE', 'SOLD_OUT', 'ENDED'],
      default: 'UPCOMING',
      index: true,
    },
    interestedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProductDrop', productDropSchema);
