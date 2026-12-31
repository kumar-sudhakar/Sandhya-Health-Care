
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

        // Email notification tracking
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

// Unique index for secure verification token hashes
bookingSchema.index(
    { verificationTokenHash: 1 },
    {
        unique: true,
        partialFilterExpression: {
            verificationTokenHash: { $type: "string" },
        },
    }
);

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;
