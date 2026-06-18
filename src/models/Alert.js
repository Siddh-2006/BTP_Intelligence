const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['critical', 'warning', 'forecast', 'event'],
      index: true,
    },
    zone: {
      type: String,
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: true,
    },
    cis_score: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    created_at: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    acknowledged: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: false,
    collection: 'alerts',
  }
);

AlertSchema.index({ created_at: -1, acknowledged: 1 });

module.exports = mongoose.model('Alert', AlertSchema);
