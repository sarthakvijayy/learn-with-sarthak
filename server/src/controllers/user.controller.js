const { freeDailyDoubts } = require('../config/env');
const { dayKey } = require('../utils/dates');

function usage(user) {
  const today = dayKey();
  const used = user.doubts?.date === today ? user.doubts.count : 0;
  return { freeDailyDoubts, used, left: user.isPro ? null : Math.max(0, freeDailyDoubts - used) };
}

async function me(req, res) {
  res.json({ user: req.user.toPublic(), usage: usage(req.user) });
}

// Onboarding + profile settings (only whitelisted fields, validated by the route).
async function updateMe(req, res) {
  const { reminder, ...rest } = req.body;
  Object.assign(req.user, rest);
  if (reminder) req.user.set('reminder', { ...req.user.toObject().reminder, ...reminder });
  if (rest.category || rest.teacher) req.user.onboarded = true;
  await req.user.save();
  res.json({ user: req.user.toPublic(), usage: usage(req.user) });
}

module.exports = { me, updateMe, usage };
