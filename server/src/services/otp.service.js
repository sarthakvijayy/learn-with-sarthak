const crypto = require('crypto');
const Otp = require('../models/Otp');
const ApiError = require('../utils/ApiError');
const { otpTtlMinutes, jwtSecret, isProd } = require('../config/env');

const MAX_ATTEMPTS = 5;

const hash = (phone, code) => crypto.createHmac('sha256', jwtSecret).update(`${phone}:${code}`).digest('hex');

/**
 * Sends the OTP by SMS. Replace the body of this function with your SMS provider
 * (e.g. MSG91, Twilio, Gupshup). In development the code is only logged.
 */
async function deliverSms(phone, code) {
  if (isProd) {
    throw new Error('No SMS provider configured. Add one in src/services/otp.service.js (deliverSms).');
  }
  console.log(`[otp] ${phone} → ${code} (development only)`);
}

async function sendOtp(phone) {
  const code = String(crypto.randomInt(100000, 1000000));
  await Otp.deleteMany({ phone });
  await Otp.create({
    phone,
    codeHash: hash(phone, code),
    expiresAt: new Date(Date.now() + otpTtlMinutes * 60 * 1000),
  });
  await deliverSms(phone, code);
  // Only expose the code outside production, to make local testing easy.
  return isProd ? {} : { devCode: code };
}

async function verifyOtp(phone, code) {
  const otp = await Otp.findOne({ phone });
  if (!otp || otp.expiresAt < new Date()) throw ApiError.badRequest('This OTP has expired. Please request a new one.');
  if (otp.attempts >= MAX_ATTEMPTS) {
    await otp.deleteOne();
    throw ApiError.tooMany('Too many wrong attempts. Please request a new OTP.');
  }

  const ok = crypto.timingSafeEqual(Buffer.from(otp.codeHash), Buffer.from(hash(phone, code)));
  if (!ok) {
    otp.attempts += 1;
    await otp.save();
    throw ApiError.badRequest('That OTP is not correct. Please try again.');
  }
  await otp.deleteOne();
}

module.exports = { sendOtp, verifyOtp };
