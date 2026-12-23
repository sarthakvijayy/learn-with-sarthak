const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    answers: [
      {
        _id: false,
        choice: { type: Number, default: -1 }, // -1 = time ran out
        correct: Boolean,
        subtopic: String,
      },
    ],
    score: Number,
    total: Number,
    xpEarned: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
