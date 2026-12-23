const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

function signToken(user) {
  return jwt.sign({ sub: String(user._id) }, jwtSecret, { expiresIn: jwtExpiresIn });
}

// Accepts "Authorization: Bearer <token>".
async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw ApiError.unauthorized();

    let payload;
    try {
      payload = jwt.verify(token, jwtSecret);
    } catch {
      throw ApiError.unauthorized('Your session has expired. Please log in again.');
    }

    const user = await User.findById(payload.sub);
    if (!user) throw ApiError.unauthorized();
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAuth, signToken };
