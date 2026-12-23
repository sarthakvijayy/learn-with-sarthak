const express = require('express');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');

const a = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { CATEGORIES, LANGUAGES, TEACHERS } = require('../models/User');

const auth = require('../controllers/auth.controller');
const user = require('../controllers/user.controller');
const chat = require('../controllers/chat.controller');
const quiz = require('../controllers/quiz.controller');
const dashboard = require('../controllers/dashboard.controller');
const payment = require('../controllers/payment.controller');

const router = express.Router();

// ── Rate limits ──────────────────────────────────────────
const otpLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { error: { message: 'Too many OTP requests. Please wait a few minutes.' } } });
const authLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
const chatLimiter = rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: { message: 'You’re asking very fast! Please wait a few seconds.' } } });

// ── Schemas ──────────────────────────────────────────────
const phone = z.string().trim().regex(/^(\+?91)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

const schemas = {
  sendOtp: z.object({ phone }),
  verifyOtp: z.object({ phone, code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit OTP') }),
  google: z.object({ credential: z.string().min(20) }),
  updateMe: z
    .object({
      name: z.string().trim().min(1).max(80),
      category: z.enum(CATEGORIES),
      goal: z.string().trim().max(120),
      teachingLanguage: z.enum(LANGUAGES),
      teacher: z.enum(TEACHERS),
      weeklyGoalMinutes: z.number().int().min(30).max(3000),
      reminder: z
        .object({
          enabled: z.boolean(),
          time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm'),
          whatsapp: z.boolean(),
          push: z.boolean(),
        })
        .partial(),
    })
    .partial()
    .strict(),
  chat: z.object({
    message: z.string().trim().min(1, 'Type your doubt first').max(2000),
    kind: z.enum(['ask', 'example', 'summary', 'quiz']).default('ask'),
    topic: z.string().trim().max(60).default('general'),
    language: z.enum(LANGUAGES).optional(),
  }),
  slug: z.object({ slug: z.string().regex(/^[a-z0-9-]{2,80}$/) }),
  check: z.object({ index: z.number().int().min(0), choice: z.number().int().min(-1) }),
  submit: z.object({ answers: z.array(z.number().int().min(-1)).min(1).max(50) }),
  verifyPayment: z.object({ orderId: z.string().min(4), paymentId: z.string().optional(), signature: z.string().optional() }),
};

// ── Routes ───────────────────────────────────────────────
router.get('/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

router.post('/auth/otp/send', otpLimiter, validate({ body: schemas.sendOtp }), a(auth.sendOtp));
router.post('/auth/otp/verify', authLimiter, validate({ body: schemas.verifyOtp }), a(auth.verifyOtp));
router.post('/auth/google', authLimiter, validate({ body: schemas.google }), a(auth.google));

router.get('/me', requireAuth, a(user.me));
router.patch('/me', requireAuth, validate({ body: schemas.updateMe }), a(user.updateMe));

router.get('/chat', requireAuth, a(chat.history));
router.post('/chat', requireAuth, chatLimiter, validate({ body: schemas.chat }), a(chat.send));

router.get('/quizzes', requireAuth, a(quiz.list));
router.get('/quizzes/:slug', requireAuth, validate({ params: schemas.slug }), a(quiz.getOne));
router.post('/quizzes/:slug/check', requireAuth, validate({ params: schemas.slug, body: schemas.check }), a(quiz.check));
router.post('/quizzes/:slug/submit', requireAuth, validate({ params: schemas.slug, body: schemas.submit }), a(quiz.submit));

router.get('/dashboard', requireAuth, a(dashboard.summary));

router.get('/payments/config', a(payment.config));
router.post('/payments/order', requireAuth, a(payment.createOrder));
router.post('/payments/verify', requireAuth, validate({ body: schemas.verifyPayment }), a(payment.verify));

module.exports = router;
