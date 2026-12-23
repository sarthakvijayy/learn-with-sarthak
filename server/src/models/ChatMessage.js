const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    topic: { type: String, default: 'general', index: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true, maxlength: 8000 },
    language: { type: String, enum: ['en', 'hinglish', 'hindi'], default: 'en' },
    tip: String, // optional "Exam point" shown under assistant replies
    action: { type: String, enum: ['quiz', null], default: null },
  },
  { timestamps: true }
);

chatMessageSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
