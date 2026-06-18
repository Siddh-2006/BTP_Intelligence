const mongoose = require('mongoose');

const DispatchLogSchema = new mongoose.Schema(
  {
    zone: {
      type: String,
      required: true,
      index: true,
    },
    unit_id: {
      type: String,
      required: true,
      index: true,
    },
    cis_at_dispatch: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    dispatched_at: {
      type: Date,
      required: true,
      default: Date.now,
    },
    cleared_at: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      required: true,
      enum: ['active', 'cleared', 'cancelled'],
      default: 'active',
      index: true,
    },
    sms_sent: {
      type: Boolean,
      default: false,
    },
    sms_text: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'dispatch_logs',
  }
);

DispatchLogSchema.index({ dispatched_at: -1 });
DispatchLogSchema.index({ zone: 1, status: 1 });

module.exports = mongoose.model('DispatchLog', DispatchLogSchema);
