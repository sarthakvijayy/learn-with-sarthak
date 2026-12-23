// All "day" logic (daily doubt limit, streaks, weekly progress) uses India time (IST, UTC+05:30),
// so a learner's day resets at their local midnight, not UTC midnight.
const IST_OFFSET_MIN = 330;

function dayKey(date = new Date()) {
  const ist = new Date(date.getTime() + IST_OFFSET_MIN * 60 * 1000);
  return ist.toISOString().slice(0, 10); // YYYY-MM-DD
}

function addDays(key, n) {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function lastNDays(n, from = new Date()) {
  const today = dayKey(from);
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)));
}

function weekdayShort(key) {
  return new Date(`${key}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });
}

module.exports = { dayKey, addDays, lastNDays, weekdayShort };
