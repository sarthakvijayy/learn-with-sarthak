const mongoose = require('mongoose');

// One document per user per IST day; powers the weekly progress chart and streaks.
const activitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  day: { type: String, required: true }, // YYYY-MM-DD (IST)
  minutes: { type: Number, default: 0 },
  doubts: { type: Number, default: 0 },
  quizzes: { type: Number, default: 0 },
});

activitySchema.index({ user: 1, day: 1 }, { unique: true });

module.exports = mongoose.model('Activity', activitySchema);
