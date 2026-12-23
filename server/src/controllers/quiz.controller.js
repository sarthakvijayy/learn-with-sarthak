const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const ApiError = require('../utils/ApiError');
const { recordActivity, currentStreak } = require('../services/progress.service');

async function list(req, res) {
  const filter = req.query.category ? { category: req.query.category } : {};
  const quizzes = await Quiz.find(filter).select('slug title subject category questions').lean();
  res.json({
    quizzes: quizzes.map((q) => ({ slug: q.slug, title: q.title, subject: q.subject, category: q.category, count: q.questions.length })),
  });
}

async function getOne(req, res) {
  const quiz = await Quiz.findOne({ slug: req.params.slug });
  if (!quiz) throw ApiError.notFound('Quiz not found');
  res.json({ quiz: quiz.toPublic() });
}

// Instant feedback for one question (answer + logic), without saving anything.
async function check(req, res) {
  const quiz = await Quiz.findOne({ slug: req.params.slug }).lean();
  if (!quiz) throw ApiError.notFound('Quiz not found');
  const q = quiz.questions[req.body.index];
  if (!q) throw ApiError.badRequest('Invalid question');
  res.json({
    correct: req.body.choice === q.answerIndex,
    answerIndex: q.answerIndex,
    explanation: q.explanation,
    hint: q.hint,
  });
}

// Grades the whole attempt on the server, awards XP and updates the streak.
async function submit(req, res) {
  const quiz = await Quiz.findOne({ slug: req.params.slug }).lean();
  if (!quiz) throw ApiError.notFound('Quiz not found');
  const { answers } = req.body;
  if (answers.length !== quiz.questions.length) throw ApiError.badRequest('Please answer every question.');

  const graded = quiz.questions.map((q, i) => ({
    choice: answers[i],
    correct: answers[i] === q.answerIndex,
    subtopic: q.subtopic,
  }));
  const score = graded.filter((a) => a.correct).length;
  const xpEarned = score * quiz.xpPerCorrect + quiz.completionBonusXp;

  const attempt = await QuizAttempt.create({
    user: req.user._id,
    quiz: quiz._id,
    answers: graded,
    score,
    total: quiz.questions.length,
    xpEarned,
  });

  await recordActivity(req.user, { minutes: 5, quizzes: 1, xp: xpEarned });
  await req.user.save();

  res.status(201).json({
    attemptId: attempt._id,
    score,
    total: quiz.questions.length,
    accuracy: Math.round((score / quiz.questions.length) * 100),
    xpEarned,
    totalXp: req.user.xp,
    streak: currentStreak(req.user),
  });
}

module.exports = { list, getOne, check, submit };
