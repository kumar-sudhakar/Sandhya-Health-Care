
const express = require("express");
const router = express.Router();

const {
    getPaymentDetails,
    createPaymentOrder,
    verifyPayment,
} = require("../controllers/paymentController");

const {
    paymentOrderLimiter,
    paymentVerificationLimiter,
} = require("../middleware/rateLimiters");

// Retrieve approved booking payment details.
router.get(
    "/:token",
    getPaymentDetails
);

// Create a Razorpay payment order.
router.post(
    "/:token/order",
    paymentOrderLimiter,
    createPaymentOrder
);

// Verify the Razorpay payment.
router.post(
    "/:token/verify",
    paymentVerificationLimiter,
    verifyPayment
);

module.exports = router;
