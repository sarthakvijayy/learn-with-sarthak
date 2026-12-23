const ChatMessage = require('../models/ChatMessage');
const ApiError = require('../utils/ApiError');
const { generateReply } = require('../services/ai.service');
const { recordActivity } = require('../services/progress.service');
const { freeDailyDoubts } = require('../config/env');
const { dayKey } = require('../utils/dates');
const { usage } = require('./user.controller');

async function history(req, res) {
  const topic = req.query.topic || 'general';
  const messages = await ChatMessage.find({ user: req.user._id, topic }).sort({ createdAt: -1 }).limit(60).lean();
  res.json({ messages: messages.reverse(), usage: usage(req.user) });
}

async function send(req, res) {
  const user = req.user;
  const { message, kind, topic, language } = req.body;
  const lang = language || user.teachingLanguage;

  // ── Daily free limit (counts reset at IST midnight) ──
  const today = dayKey();
  if (user.doubts?.date !== today) user.doubts = { date: today, count: 0 };
  if (!user.isPro && user.doubts.count >= freeDailyDoubts) {
    throw ApiError.paymentRequired(`You’ve used all ${freeDailyDoubts} free doubts for today.`, { reason: 'DAILY_LIMIT' });
  }

  const recent = await ChatMessage.find({ user: user._id, topic }).sort({ createdAt: -1 }).limit(10).lean();

  const reply = await generateReply({
    kind,
    message,
    history: recent.reverse(),
    profile: { teacher: user.teacher, language: lang, category: user.category, goal: user.goal },
  });

  const [userMsg, aiMsg] = await ChatMessage.insertMany([
    { user: user._id, topic, role: 'user', content: message, language: lang },
    {
      user: user._id,
      topic,
      role: 'assistant',
      content: reply.content,
      tip: reply.tip,
      language: lang,
      action: kind === 'quiz' ? 'quiz' : null,
    },
  ]);

  user.doubts.count += 1;
  await recordActivity(user, { minutes: 2, doubts: 1 });
  await user.save();

  res.status(201).json({ messages: [userMsg, aiMsg], usage: usage(user), demo: reply.demo });
}

module.exports = { history, send };
