const mongoose = require('mongoose');

const brandFollowerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    notifyNewProducts: { type: Boolean, default: true },
    notifyRestocks: { type: Boolean, default: true },
    notifyDrops: { type: Boolean, default: true },
  },
  { timestamps: true }
);

brandFollowerSchema.index({ user: 1, store: 1 }, { unique: true });

module.exports = mongoose.model('BrandFollower', brandFollowerSchema);
