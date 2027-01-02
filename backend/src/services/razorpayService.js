
const Razorpay = require("razorpay");
const crypto = require("crypto");

// Initialize Razorpay using backend environment variables.
if (
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET
) {
    throw new Error(
        "Razorpay API credentials are missing from environment variables."
    );
}

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Generate a cryptographically secure payment access token.
const generatePaymentToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

// Hash payment access token before database storage.
const hashPaymentToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

// Create a Razorpay order.
const createRazorpayOrder = async ({
    bookingId,
    amountPaise,
}) => {
    if (
        !Number.isSafeInteger(amountPaise) ||
        amountPaise <= 0
    ) {
        throw new Error("Invalid payment amount.");
    }

    if (!bookingId) {
        throw new Error("Booking ID is required.");
    }

    const order = await razorpay.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: `booking_${bookingId}`,
        notes: {
            bookingId: bookingId.toString(),
        },
    });

    return order;
};

// Verify Razorpay Checkout payment signature.
const verifyPaymentSignature = ({
    orderId,
    paymentId,
    signature,
}) => {
    if (
        typeof orderId !== "string" ||
        typeof paymentId !== "string" ||
        typeof signature !== "string" ||
        !/^[a-f0-9]{64}$/i.test(signature)
    ) {
        return false;
    }

    const expectedSignature = crypto
        .createHmac(
            "sha256",
            process.env.RAZORPAY_KEY_SECRET
        )
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

    const receivedBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(
        expectedSignature,
        "hex"
    );

    if (
        receivedBuffer.length !== expectedBuffer.length
    ) {
        return false;
    }

    return crypto.timingSafeEqual(
        expectedBuffer,
        receivedBuffer
    );
};

// Verify Razorpay webhook signature using the original raw request body.
const verifyWebhookSignature = ({
    rawBody,
    signature,
}) => {
    const webhookSecret =
        process.env.RAZORPAY_WEBHOOK_SECRET;

    // Safe diagnostic: never log the actual secret.
    console.log(
        "[Razorpay] Webhook secret configured:",
        Boolean(webhookSecret)
    );

    if (!webhookSecret) {
        throw new Error(
            "Razorpay webhook secret is not configured."
        );
    }

    if (
        (!Buffer.isBuffer(rawBody) &&
            typeof rawBody !== "string") ||
        !signature ||
        typeof signature !== "string" ||
        !/^[a-f0-9]{64}$/i.test(signature)
    ) {
        return false;
    }

    const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

    const receivedBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(
        expectedSignature,
        "hex"
    );

    if (
        receivedBuffer.length !== expectedBuffer.length
    ) {
        return false;
    }

    return crypto.timingSafeEqual(
        expectedBuffer,
        receivedBuffer
    );
};

// Fetch payment details directly from Razorpay.
const fetchRazorpayPayment = async (paymentId) => {
    if (
        typeof paymentId !== "string" ||
        !paymentId.trim()
    ) {
        throw new Error("Invalid Razorpay payment ID.");
    }

    return razorpay.payments.fetch(paymentId);
};

module.exports = {
    generatePaymentToken,
    hashPaymentToken,
    createRazorpayOrder,
    verifyPaymentSignature,
    verifyWebhookSignature,
    fetchRazorpayPayment,
};
