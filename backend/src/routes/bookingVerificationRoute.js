
const express = require("express");
const router = express.Router();

const {
    verifyBooking,
} = require("../controllers/bookingVerificationController");

router.get("/:token", verifyBooking);

module.exports = router;
