
const express = require("express");
const cors = require("cors");

const serviceRoute = require("./routes/serviceRoute");
const bookingRoute = require("./routes/bookingRoute");
const adminRoute = require("./routes/adminRoute");
const bookingVerificationRoute = require("./routes/bookingVerificationRoute");
const contactRoute = require("./routes/contactRoute");
const paymentRoute = require("./routes/paymentRoute");

const {
    handlePaymentWebhook,
} = require("./controllers/paymentController");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
    process.env.FRONTEND_URL,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
].filter(Boolean);

// CORS configuration
app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests without an Origin header
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            const error = new Error("Not allowed by CORS");
            error.statusCode = 403;

            return callback(error);
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

// Razorpay webhook must receive the original raw request body.
// IMPORTANT: This route must remain before express.json().
app.post(
    "/api/payments/webhook",
    express.raw({
        type: "application/json",
        limit: "100kb",
    }),
    handlePaymentWebhook
);

// Parse JSON for all other API requests.
app.use(express.json({ limit: "20kb" }));

// API routes
app.use("/api/services", serviceRoute);
app.use("/api/bookings", bookingRoute);
app.use("/api/admin", adminRoute);
app.use("/api/booking-verification", bookingVerificationRoute);
app.use("/api/contact", contactRoute);
app.use("/api/payments", paymentRoute);

// Root health check
app.get("/", (req, res) => {
    res.status(200).send("Sandhya Health Care API is running!");
});

// API health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend is working successfully",
    });
});

// Handle unknown routes
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "The requested resource was not found.",
    });
});

// Centralized error handler
app.use((err, req, res, next) => {
    console.error("Backend error:", err.message);

    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;

    if (
        !Number.isInteger(statusCode) ||
        statusCode < 400 ||
        statusCode > 599
    ) {
        statusCode = 500;
    }

    let message = "Internal server error.";

    // Handle CORS errors
    if (err.message === "Not allowed by CORS") {
        statusCode = 403;
        message = "Access denied by CORS policy.";
    }

    // Handle malformed JSON
    else if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        "body" in err
    ) {
        statusCode = 400;
        message = "Invalid JSON request body.";
    }

    // Handle oversized request body
    else if (err.type === "entity.too.large") {
        statusCode = 413;
        message = "Request body is too large.";
    }

    // Handle unsupported request content
    else if (err.status === 415) {
        statusCode = 415;
        message = "Unsupported request content.";
    }

    return res.status(statusCode).json({
        success: false,
        message:
            statusCode >= 500
                ? "Internal server error."
                : message,
    });
});

module.exports = app;
