const Activity = require('../models/Activity');
const { dayKey, addDays } = require('../utils/dates');

/**
 * Records learning activity for today and updates the user's streak.
 * Call it whenever the learner does something meaningful (asks a doubt, finishes a quiz).
 * The caller is responsible for saving `user`.
 */
async function recordActivity(user, { minutes = 0, doubts = 0, quizzes = 0, xp = 0 } = {}) {
  const today = dayKey();

  await Activity.updateOne(
    { user: user._id, day: today },
    { $inc: { minutes, doubts, quizzes } },
    { upsert: true }
  );

  const last = user.streak?.lastActiveDay;
  if (last !== today) {
    const continues = last === addDays(today, -1);
    user.streak = { count: continues ? (user.streak.count || 0) + 1 : 1, lastActiveDay: today };
  }
  user.xp = (user.xp || 0) + xp;
}

/** Streak to show: if the learner missed yesterday, the streak is broken. */
function currentStreak(user) {
  const today = dayKey();
  const last = user.streak?.lastActiveDay;
  if (!last) return 0;
  if (last === today || last === addDays(today, -1)) return user.streak.count || 0;
  return 0;
}

function levelFor(xp) {
  // 200 XP per level, named tiers for a little motivation.
  const level = Math.floor(xp / 200) + 1;
  const names = ['Beginner', 'Curious Learner', 'Steady Learner', 'Focused Learner', 'Rising Scholar', 'Rising Scholar', 'Scholar', 'Expert', 'Master'];
  return {
    level,
    name: names[Math.min(level - 1, names.length - 1)],
    xpIntoLevel: xp % 200,
    xpForNext: 200 - (xp % 200),
  };
}

module.exports = { recordActivity, currentStreak, levelFor };
