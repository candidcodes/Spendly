const rateLimit = require("express-rate-limit");

// General limiter — applies to all routes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      100,             // 100 requests per 15 mins per IP
  message: {
    success: false,
    message: "Too many requests, please try again after 15 minutes",
  },
});

// Strict limiter — for login and register
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      10,              // only 10 attempts per 15 mins per IP
  message: {
    success: false,
    message: "Too many auth attempts, please try again after 15 minutes",
  },
});

// Very strict — for import endpoint (protects Gemini API bill)
const importLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max:      5,               // only 5 imports per hour per IP
  message: {
    success: false,
    message: "Import limit reached, please try again after an hour",
  },
});

module.exports = { generalLimiter, authLimiter, importLimiter };