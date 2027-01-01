
const express = require("express");
const router = express.Router();

const {
    createBooking,
    getAllBookings,
    getBookingById,
    updateBookingStatus,
} = require("../controllers/bookingController");

const adminAuth = require("../middleware/adminAuth");

const {
    bookingLimiter,
} = require("../middleware/rateLimiters");

// Check permission according to the requested booking status.
const checkBookingStatusPermission = (req, res, next) => {
    const status = req.body.status;

    if (status === "Approved") {
        return adminAuth.requirePermission("bookings.approve")(
            req,
            res,
            next
        );
    }

    if (status === "Rejected") {
        return adminAuth.requirePermission("bookings.reject")(
            req,
            res,
            next
        );
    }

    return res.status(400).json({
        success: false,
        message: "Invalid booking status.",
    });
};

// Customer: Submit a new booking request (public)
// Rate limit: 10 requests per 15 minutes per IP.
router.post("/", bookingLimiter, createBooking);

// Admin: View all bookings
router.get(
    "/",
    adminAuth,
    adminAuth.requirePermission("bookings.view"),
    getAllBookings
);

// Admin: View a booking by ID
router.get(
    "/:id",
    adminAuth,
    adminAuth.requirePermission("bookings.view"),
    getBookingById
);

// Admin: Approve or reject a booking
router.patch(
    "/:id/status",
    adminAuth,
    checkBookingStatusPermission,
    updateBookingStatus
);

module.exports = router;
