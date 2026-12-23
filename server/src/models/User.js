const mongoose = require('mongoose');

const CATEGORIES = ['kids', 'school', 'govt', 'it', 'biz'];
const LANGUAGES = ['en', 'hinglish', 'hindi'];
const TEACHERS = ['story', 'mentor', 'strict', 'founder'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 80 },
    email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    phone: { type: String, trim: true, sparse: true, unique: true }, // E.164, e.g. +919876543210
    googleId: { type: String, sparse: true, unique: true },
    avatarUrl: String,

    // Onboarding
    onboarded: { type: Boolean, default: false },
    category: { type: String, enum: CATEGORIES, default: 'govt' },
    goal: { type: String, trim: true, maxlength: 120 }, // e.g. "SSC CGL prep"
    teachingLanguage: { type: String, enum: LANGUAGES, default: 'en' },
    teacher: { type: String, enum: TEACHERS, default: 'mentor' },

    // Plan
    plan: { type: String, enum: ['free', 'pro'], default: 'free' },
    planExpiresAt: Date,

    // Daily free-doubt counter (reset when `date` changes; date is an IST day key)
    doubts: {
      date: String,
      count: { type: Number, default: 0 },
    },

    // Gamification
    xp: { type: Number, default: 0 },
    streak: {
      count: { type: Number, default: 0 },
      lastActiveDay: String, // IST day key
    },
    weeklyGoalMinutes: { type: Number, default: 420 },

    // Reminders
    reminder: {
      enabled: { type: Boolean, default: true },
      time: { type: String, default: '21:00' }, // HH:mm, IST
      whatsapp: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.virtual('isPro').get(function isPro() {
  return this.plan === 'pro' && (!this.planExpiresAt || this.planExpiresAt > new Date());
});

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    avatarUrl: this.avatarUrl,
    onboarded: this.onboarded,
    category: this.category,
    goal: this.goal,
    teachingLanguage: this.teachingLanguage,
    teacher: this.teacher,
    plan: this.isPro ? 'pro' : 'free',
    planExpiresAt: this.planExpiresAt,
    xp: this.xp,
    streak: this.streak,
    reminder: this.reminder,
  };
};

module.exports = mongoose.model('User', userSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.LANGUAGES = LANGUAGES;
module.exports.TEACHERS = TEACHERS;
