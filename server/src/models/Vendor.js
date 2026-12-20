const mongoose = require('mongoose');

const verificationHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    actedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const vendorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    businessName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    category: { type: String, required: true, index: true },
    description: { type: String, default: '' },
    instagramUrl: { type: String, default: '' },
    location: {
      city: { type: String, default: 'Mumbai', index: true },
      state: { type: String, default: 'Maharashtra' },
      pincode: { type: String, default: '' },
    },
    shippingInfo: {
      dispatchDays: { type: Number, default: 3 },
      shippingFee: { type: Number, default: 79 },
      freeShippingAbove: { type: Number, default: 999 },
      shipsPanIndia: { type: Boolean, default: true },
    },
    payoutDetails: {
      accountHolder: { type: String, default: '' },
      upiId: { type: String, default: '' },
      bankLast4: { type: String, default: '' },
      ifsc: { type: String, default: '' },
    },
    verificationDocs: [
      {
        label: String,
        reference: String,
        submittedAt: { type: Date, default: Date.now },
      },
    ],
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'INFO_REQUESTED', 'SUSPENDED'],
      default: 'PENDING',
      index: true,
    },
    verificationHistory: [verificationHistorySchema],
    onboardingStep: { type: Number, default: 1, min: 1, max: 4 },
    onboardingComplete: { type: Boolean, default: false },
    commissionRate: { type: Number, default: 0.08 },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vendor', vendorSchema);
