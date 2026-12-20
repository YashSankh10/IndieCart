const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    senderRole: { type: String, enum: ['CUSTOMER', 'VENDOR'], required: true },
    text: { type: String, required: true },
    sentAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const customRequestSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    referenceImage: { type: String, default: '' },
    budget: { type: Number, required: true },
    desiredDeliveryDate: { type: Date },
    requirements: { type: String, default: '' },
    quoteAmount: { type: Number, default: 0 },
    productionDays: { type: Number, default: 7 },
    advanceRequired: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['PENDING', 'QUESTION_ASKED', 'QUOTED', 'ACCEPTED', 'IN_PRODUCTION', 'COMPLETED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    messages: [messageSchema],
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CustomRequest', customRequestSchema);
