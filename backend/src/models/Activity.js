const mongoose = require('mongoose');

const ACTIVITY_TYPES = ['walking', 'running', 'cycling', 'sleep', 'food intake'];

const UNITS = {
  walking: 'steps',
  running: 'km',
  cycling: 'km',
  sleep: 'hours',
  'food intake': 'calories',
};

const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true, default: () => new Date() },
    type: { type: String, required: true, enum: ACTIVITY_TYPES },
    value: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

activitySchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Activity', activitySchema);
module.exports.ACTIVITY_TYPES = ACTIVITY_TYPES;
module.exports.UNITS = UNITS;
