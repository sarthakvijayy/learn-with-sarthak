class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }

  static badRequest(msg = 'Bad request', details) { return new ApiError(400, msg, details); }
  static unauthorized(msg = 'Please log in to continue') { return new ApiError(401, msg); }
  static paymentRequired(msg, details) { return new ApiError(402, msg, details); }
  static forbidden(msg = 'You do not have access to this') { return new ApiError(403, msg); }
  static notFound(msg = 'Not found') { return new ApiError(404, msg); }
  static tooMany(msg = 'Too many requests, please try again shortly') { return new ApiError(429, msg); }
}

module.exports = ApiError;
