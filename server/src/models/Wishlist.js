const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    collectionName: { type: String, default: 'Saved Finds', trim: true },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

wishlistSchema.index({ user: 1, collectionName: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
