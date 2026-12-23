const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const Quiz = require('../models/Quiz');
const quizzes = require('./quizzes');

(async () => {
  try {
    await connectDB();
    for (const q of quizzes) {
      await Quiz.findOneAndUpdate({ slug: q.slug }, q, { upsert: true, new: true, runValidators: true });
      console.log(`[seed] quiz "${q.slug}" ready (${q.questions.length} questions)`);
    }
  } catch (err) {
    console.error('[seed] failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
})();
