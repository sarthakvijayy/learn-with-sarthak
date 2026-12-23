const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');
const paymentService = require('../services/payment.service');
const { proPriceInr } = require('../config/env');

async function createOrder(req, res) {
  if (req.user.isPro) throw ApiError.badRequest('You are already a Pro member.');
  const amountPaise = proPriceInr * 100;
  const order = await paymentService.createOrder({
    amountPaise,
    receipt: `lws_${String(req.user._id).slice(-8)}_${Date.now()}`,
    notes: { userId: String(req.user._id), plan: 'pro-yearly' },
  });

  await Payment.create({ user: req.user._id, provider: order.provider, orderId: order.orderId, amount: amountPaise });

  res.status(201).json({
    ...order,
    amount: amountPaise,
    currency: 'INR',
    name: 'Learn With Sarthak',
    description: 'Founding Member — 1 year',
    prefill: { email: req.user.email || '', contact: req.user.phone || '', name: req.user.name || '' },
  });
}

async function verify(req, res) {
  const { orderId, paymentId, signature } = req.body;
  const payment = await Payment.findOne({ orderId, user: req.user._id });
  if (!payment) throw ApiError.notFound('Order not found');
  if (payment.status === 'paid') return res.json({ ok: true, user: req.user.toPublic() });

  const valid =
    payment.provider === 'mock'
      ? paymentService.mode() === 'mock'
      : paymentService.verifySignature({ orderId, paymentId, signature });

  if (!valid) {
    payment.status = 'failed';
    await payment.save();
    throw ApiError.badRequest('We could not verify this payment. If money was deducted, it will be refunded automatically.');
  }

  payment.status = 'paid';
  payment.paymentId = paymentId || `mock_pay_${Date.now()}`;
  await payment.save();

  // Extend from today, or from the current expiry if the plan is still active.
  const base = req.user.isPro && req.user.planExpiresAt > new Date() ? new Date(req.user.planExpiresAt) : new Date();
  base.setFullYear(base.getFullYear() + 1);
  req.user.plan = 'pro';
  req.user.planExpiresAt = base;
  await req.user.save();

  res.json({ ok: true, user: req.user.toPublic() });
}

function config(_req, res) {
  res.json({ mode: paymentService.mode(), priceInr: proPriceInr, regularPriceInr: 2499 });
}

module.exports = { createOrder, verify, config };
