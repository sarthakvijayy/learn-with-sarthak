const Activity = require('../models/Activity');
const QuizAttempt = require('../models/QuizAttempt');
const ChatMessage = require('../models/ChatMessage');
const { currentStreak, levelFor } = require('../services/progress.service');
const { lastNDays, weekdayShort, dayKey } = require('../utils/dates');
const { usage } = require('./user.controller');

async function summary(req, res) {
  const user = req.user;
  const days = lastNDays(7);
  const today = dayKey();

  const [activity, weakAgg, lastMsg] = await Promise.all([
    Activity.find({ user: user._id, day: { $in: days } }).lean(),

    // Accuracy per subtopic across the learner's last 30 attempts.
    QuizAttempt.aggregate([
      { $match: { user: user._id } },
      { $sort: { createdAt: -1 } },
      { $limit: 30 },
      { $unwind: '$answers' },
      {
        $group: {
          _id: '$answers.subtopic',
          attempted: { $sum: 1 },
          correct: { $sum: { $cond: ['$answers.correct', 1, 0] } },
        },
      },
      { $project: { _id: 0, topic: '$_id', attempted: 1, accuracy: { $round: [{ $multiply: [{ $divide: ['$correct', '$attempted'] }, 100] }, 0] } } },
      { $match: { accuracy: { $lt: 75 } } },
      { $sort: { accuracy: 1 } },
      { $limit: 4 },
    ]),

    ChatMessage.findOne({ user: user._id }).sort({ createdAt: -1 }).select('topic createdAt').lean(),
  ]);

  const byDay = Object.fromEntries(activity.map((a) => [a.day, a]));
  const week = days.map((d) => ({
    day: d,
    label: d === today ? 'Today' : weekdayShort(d),
    minutes: byDay[d]?.minutes || 0,
    active: Boolean(byDay[d]),
  }));
  const weekMinutes = week.reduce((s, d) => s + d.minutes, 0);

  res.json({
    user: user.toPublic(),
    usage: usage(user),
    streak: currentStreak(user),
    xp: user.xp,
    level: levelFor(user.xp),
    week,
    weekMinutes,
    weeklyGoalMinutes: user.weeklyGoalMinutes,
    weakTopics: weakAgg,
    continueTopic: lastMsg?.topic || null,
  });
}

module.exports = { summary };
