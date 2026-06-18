const mongoose = require('mongoose');

const PatrolUnitSchema = new mongoose.Schema(
  {
    unit_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    unit_name: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['available', 'deployed', 'returning'],
      default: 'available',
      index: true,
    },
    current_zone: {
      type: String,
      required: true,
    },
    officer_name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    deployed_at: {
      type: Date,
      default: null,
    },
    estimated_free_at: {
      type: Date,
      default: null,
    },
    last_location: {
      lat: {
        type: Number,
        required: true,
      },
      lng: {
        type: Number,
        required: true,
      },
    },
  },
  {
    timestamps: true,
    collection: 'patrol_units',
  }
);

module.exports = mongoose.model('PatrolUnit', PatrolUnitSchema);
