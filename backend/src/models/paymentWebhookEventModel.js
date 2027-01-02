
const mongoose = require("mongoose");

const paymentWebhookEventSchema = new mongoose.Schema(
    {
        // Unique event ID supplied by Razorpay.
        eventId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        // Razorpay event type.
        event: {
            type: String,
            required: true,
            trim: true,
        },

        // Related Razorpay identifiers.
        paymentId: {
            type: String,
            default: null,
        },

        orderId: {
            type: String,
            default: null,
        },

        // Webhook processing lifecycle.
        status: {
            type: String,
            enum: [
                "Received",
                "Processing",
                "Processed",
                "Failed",
            ],
            default: "Received",
        },

        // Number of processing attempts.
        attempts: {
            type: Number,
            default: 0,
            min: 0,
        },

        processedAt: {
            type: Date,
            default: null,
        },

        lastError: {
            type: String,
            default: null,
            maxlength: 1000,
        },
    },
    {
        timestamps: true,
    }
);


// Find webhook events associated with a payment.
paymentWebhookEventSchema.index({
    paymentId: 1,
});

const PaymentWebhookEvent = mongoose.model(
    "PaymentWebhookEvent",
    paymentWebhookEventSchema
);

module.exports = PaymentWebhookEvent;
