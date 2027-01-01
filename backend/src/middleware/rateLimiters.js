
const { rateLimit } = require("express-rate-limit");

// Admin login: maximum 5 attempts per 15 minutes per IP.
const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes.",
    },
});

// Public booking: maximum 10 submissions per 15 minutes per IP.
const bookingLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many booking requests. Please try again later.",
    },
});

// Public contact form: maximum 5 messages per 15 minutes per IP.
const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many contact messages. Please try again after 15 minutes.",
    },
});

// Public employee QR verification: maximum 30 requests per 15 minutes per IP.
const verificationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many verification requests. Please try again later.",
    },
});

module.exports = {
    adminLoginLimiter,
    bookingLimiter,
    contactLimiter,
    verificationLimiter,
};
