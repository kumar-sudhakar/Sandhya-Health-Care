
const express = require("express");
const cors = require("cors");

const serviceRoute = require("./routes/serviceRoute");
const bookingRoute = require("./routes/bookingRoute");
const adminRoute = require("./routes/adminRoute");
const bookingVerificationRoute = require("./routes/bookingVerificationRoute");

const app = express();

// Allow requests from the local frontend
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
];

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests without an Origin header (e.g. server-side tools)
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

// Limit incoming JSON request bodies
app.use(express.json({ limit: "20kb" }));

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
