const crypto = require('crypto');
const { razorpay, paymentsMock } = require('../config/env');

let client = null;
function razorpayClient() {
  if (!razorpay.keyId || !razorpay.keySecret) return null;
  if (!client) {
    const Razorpay = require('razorpay');
    client = new Razorpay({ key_id: razorpay.keyId, key_secret: razorpay.keySecret });
  }
  return client;
}

function mode() {
  if (razorpayClient()) return 'razorpay';
  if (paymentsMock) return 'mock';
  return 'disabled';
}

async function createOrder({ amountPaise, receipt, notes }) {
  const m = mode();
  if (m === 'razorpay') {
    const order = await razorpayClient().orders.create({ amount: amountPaise, currency: 'INR', receipt, notes });
    return { provider: 'razorpay', orderId: order.id, keyId: razorpay.keyId };
  }
  if (m === 'mock') {
    return { provider: 'mock', orderId: `mock_${crypto.randomBytes(8).toString('hex')}` };
  }
  throw Object.assign(new Error('Payments are not configured yet. Add Razorpay keys to the server .env file.'), { status: 503 });
}

// Razorpay signs "<order_id>|<payment_id>" with your key secret (HMAC-SHA256).
function verifySignature({ orderId, paymentId, signature }) {
  if (!razorpay.keySecret) return false;
  const expected = crypto.createHmac('sha256', razorpay.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { createOrder, verifySignature, mode };
