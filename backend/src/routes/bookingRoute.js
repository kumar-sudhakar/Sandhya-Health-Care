const express = require("express");
const router = express.Router();

const {
    createBooking,
    getAllBookings,
    getBookingById,
    updateBookingStatus,
} = require("../controllers/bookingController");

const adminAuth = require("../middleware/adminAuth");

// Customer: Submit a new booking request
router.post("/", createBooking);

// Admin: Get all bookings
router.get("/", adminAuth, getAllBookings);

// Admin: Get booking by ID
router.get("/:id", adminAuth, getBookingById);

// Admin: Update booking status
router.patch("/:id/status", adminAuth, updateBookingStatus);

module.exports = router;