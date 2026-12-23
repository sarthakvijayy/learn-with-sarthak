const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../middleware/auth');
const otpService = require('../services/otp.service');
const { googleClientId } = require('../config/env');

const toE164 = (phone) => `+91${phone.replace(/\D/g, '').slice(-10)}`;

async function sendOtp(req, res) {
  const phone = toE164(req.body.phone);
  const result = await otpService.sendOtp(phone);
  res.json({ ok: true, phone, ...result });
}

async function verifyOtp(req, res) {
  const phone = toE164(req.body.phone);
  await otpService.verifyOtp(phone, req.body.code);

  let user = await User.findOne({ phone });
  const isNew = !user;
  if (!user) user = await User.create({ phone });

  res.json({ token: signToken(user), user: user.toPublic(), isNew });
}

let googleClient;
async function google(req, res) {
  if (!googleClientId) throw ApiError.badRequest('Google sign-in is not configured on the server.');
  googleClient = googleClient || new OAuth2Client(googleClientId);

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: req.body.credential, audience: googleClientId });
    payload = ticket.getPayload();
  } catch {
    throw ApiError.unauthorized('Google sign-in failed. Please try again.');
  }
  if (!payload?.email_verified) throw ApiError.unauthorized('Your Google email is not verified.');

  let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email }] });
  const isNew = !user;
  if (!user) {
    user = await User.create({ googleId: payload.sub, email: payload.email, name: payload.name, avatarUrl: payload.picture });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    await user.save();
  }

  res.json({ token: signToken(user), user: user.toPublic(), isNew });
}

module.exports = { sendOtp, verifyOtp, google };
