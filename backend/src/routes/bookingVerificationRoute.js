
const express = require("express");
const router = express.Router();

const {
    verifyBooking,
} = require("../controllers/bookingVerificationController");

const {
    verificationLimiter,
} = require("../middleware/rateLimiters");

// Public: Verify booking QR token
// Rate limit: 30 requests per 15 minutes per IP.
router.get("/:token", verificationLimiter, verifyBooking);

module.exports = router;
