const mongoose = require('mongoose');

const demandResponseSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    message: { type: String, required: true },
    quotePrice: { type: Number, required: true },
    estimatedDays: { type: Number, default: 5 },
    availability: { type: String, default: 'Made to order' },
    imageUrl: { type: String, default: '' },
    customisationNote: { type: String, default: '' },
    status: { type: String, enum: ['SUBMITTED', 'SELECTED', 'DECLINED'], default: 'SUBMITTED' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const demandRequestSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    budget: { type: Number, required: true },
    locationCity: { type: String, default: 'Pan-India' },
    desiredDeliveryDate: { type: Date },
    preferences: { type: String, default: '' },
    referenceImage: { type: String, default: '' },
    status: { type: String, enum: ['OPEN', 'MATCHED', 'CLOSED'], default: 'OPEN', index: true },
    responses: [demandResponseSchema],
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DemandRequest', demandRequestSchema);
