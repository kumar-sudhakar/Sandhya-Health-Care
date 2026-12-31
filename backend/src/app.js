
const express = require("express");
const cors = require("cors");

const serviceRoute = require("./routes/serviceRoute");
const bookingRoute = require("./routes/bookingRoute");
const adminRoute = require("./routes/adminRoute");
const bookingVerificationRoute = require("./routes/bookingVerificationRoute");

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/services", serviceRoute);
app.use("/api/bookings", bookingRoute);
app.use("/api/admin", adminRoute);
app.use("/api/booking-verification", bookingVerificationRoute);

// Health check
app.get("/", (req, res) => {
    res.send("Sandhya Health Care API is running!");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend is working successfully",
    });
});

module.exports = app;
