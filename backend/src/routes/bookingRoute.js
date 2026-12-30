
const express = require("express");
const router = express.Router();

const {
    createBooking,
} = require("../controllers/bookingController");

// Submit a new booking request
router.post("/", createBooking);

module.exports = router;
