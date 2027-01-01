
const express = require("express");

const {
    submitContactForm,
} = require("../controllers/contactController");

const {
    contactLimiter,
} = require("../middleware/rateLimiters");

const router = express.Router();

// Public contact form submission
router.post("/", contactLimiter, submitContactForm);

module.exports = router;
