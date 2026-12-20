const mongoose = require('mongoose');

const searchEventSchema = new mongoose.Schema(
  {
    query: { type: String, required: true, lowercase: true, trim: true, index: true },
    category: { type: String, default: '', index: true },
    city: { type: String, default: 'Pan-India', index: true },
    resultCount: { type: Number, default: 0 },
    userRole: { type: String, default: 'ANON' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SearchEvent', searchEventSchema);
