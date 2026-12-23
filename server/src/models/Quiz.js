const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: { type: [String], validate: (v) => v.length >= 2 && v.length <= 6 },
    answerIndex: { type: Number, required: true },
    explanation: { type: String, required: true }, // the correct logic
    hint: String, // friendly line shown on a wrong answer
    subtopic: { type: String, required: true }, // used for weak-topic tracking
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    subject: String, // e.g. "Economy"
    category: { type: String, enum: ['kids', 'school', 'govt', 'it', 'biz'], default: 'govt' },
    secondsPerQuestion: { type: Number, default: 30 },
    xpPerCorrect: { type: Number, default: 20 },
    completionBonusXp: { type: Number, default: 10 },
    questions: [questionSchema],
  },
  { timestamps: true }
);

// Public shape: never send answers or explanations up front.
quizSchema.methods.toPublic = function toPublic() {
  return {
    slug: this.slug,
    title: this.title,
    subject: this.subject,
    secondsPerQuestion: this.secondsPerQuestion,
    xpPerCorrect: this.xpPerCorrect,
    questions: this.questions.map((q) => ({ question: q.question, options: q.options })),
  };
};

module.exports = mongoose.model('Quiz', quizSchema);
