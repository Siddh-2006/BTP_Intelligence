const mongoose = require('mongoose');

const ViolationSchema = new mongoose.Schema(
  {
    violation_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    junction_name: {
      type: String,
      required: true,
    },
    created_d: {
      type: Date,
      required: true,
      index: true,
    },
    vehicle_type: {
      type: String,
      required: true,
      index: true,
    },
    vehicle_number: {
      type: String,
      required: true,
    },
    violation_1: {
      type: String,
      required: true,
    },
    police_station: {
      type: String,
      required: true,
      index: true,
    },
    validation: {
      type: String,
      enum: ['approved', 'rejected', 'null'],
      default: 'null',
    },
    cis_score: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    cluster_id: {
      type: Number,
      required: true,
      default: -1,
      // -1 = noise/outlier; 0-4 = cluster group
    },
    offence_code: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'violations',
  }
);

// Compound index for geospatial-style queries
ViolationSchema.index({ latitude: 1, longitude: 1 });
ViolationSchema.index({ police_station: 1, created_d: -1 });
ViolationSchema.index({ cluster_id: 1, cis_score: -1 });

module.exports = mongoose.model('Violation', ViolationSchema);
