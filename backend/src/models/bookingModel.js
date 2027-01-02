
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        // Which service the customer wants
        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true,
        },

        // Customer information
        customerName: {
            type: String,
            required: true,
            trim: true,
        },

        phone: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },

        // Service location
        address: {
            type: String,
            required: true,
            trim: true,
        },

        city: {
            type: String,
            required: true,
            trim: true,
        },

        pincode: {
            type: String,
            required: true,
            trim: true,
        },

        // Booking requirements
        requestedDate: {
            type: Date,
            required: true,
        },

        duration: {
            type: String,
            required: true,
            trim: true,
        },

        preferredStaffGender: {
            type: String,
            enum: ["Male", "Female", "No preference"],
            default: "No preference",
        },

        patientRequirements: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: "",
        },

        // Booking management
        status: {
            type: String,
            enum: [
                "Pending",
                "Approved",
                "Rejected",
                "Cancelled",
                "Confirmed",
                "In Progress",
                "Completed",
            ],
            default: "Pending",
        },

        // Final approved service price (Indian rupees)
        finalPrice: {
            type: Number,
            min: 0,
            default: null,
        },

        // Secure QR booking verification
        verificationTokenHash: {
            type: String,
            default: null,
            select: false,
        },

        verificationTokenCreatedAt: {
            type: Date,
            default: null,
        },

        verificationTokenExpiresAt: {
            type: Date,
            default: null,
        },

        // Razorpay payment management
        paymentStatus: {
            type: String,
            enum: [
                "Not Initiated",
                "Pending",
                "Paid",
                "Failed",
                "Refunded",
            ],
            default: "Not Initiated",
        },

        // Razorpay order ID
        paymentOrderId: {
            type: String,
            default: null,
        },

        // Expected order amount in paise
        paymentOrderAmountPaise: {
            type: Number,
            min: 0,
            default: null,
        },

        // Verified Razorpay payment ID
        paymentId: {
            type: String,
            default: null,
        },

        // Actual verified payment amount in paise
        paymentAmountPaise: {
            type: Number,
            min: 0,
            default: null,
        },

        paymentCurrency: {
            type: String,
            enum: ["INR"],
            default: "INR",
        },

        paymentPaidAt: {
            type: Date,
            default: null,
        },

        // Separate secure payment-link access token
        paymentTokenHash: {
            type: String,
            default: null,
            select: false,
        },

        paymentTokenCreatedAt: {
            type: Date,
            default: null,
        },

        paymentTokenExpiresAt: {
            type: Date,
            default: null,
        },

        // Payment confirmation email tracking
        paymentEmailStatus: {
            type: String,
            enum: ["Not Sent", "Pending", "Sent", "Failed"],
            default: "Not Sent",
        },

        paymentEmailSentAt: {
            type: Date,
            default: null,
        },

        // Booking approval email tracking
        emailNotificationStatus: {
            type: String,
            enum: ["Not Sent", "Pending", "Sent", "Failed"],
            default: "Not Sent",
        },

        emailNotificationSentAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Unique index for secure QR verification token hashes
bookingSchema.index(
    { verificationTokenHash: 1 },
    {
        unique: true,
        partialFilterExpression: {
            verificationTokenHash: { $type: "string" },
        },
    }
);

// Unique index for secure payment access token hashes
bookingSchema.index(
    { paymentTokenHash: 1 },
    {
        unique: true,
        partialFilterExpression: {
            paymentTokenHash: { $type: "string" },
        },
    }
);

// Prevent duplicate Razorpay order IDs
bookingSchema.index(
    { paymentOrderId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            paymentOrderId: { $type: "string" },
        },
    }
);

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;
