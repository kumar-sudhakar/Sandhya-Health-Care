
const Booking = require("../models/bookingModel");
const PaymentWebhookEvent = require("../models/paymentWebhookEventModel");

const {
    hashPaymentToken,
    createRazorpayOrder,
    verifyPaymentSignature,
    verifyWebhookSignature,
    fetchRazorpayPayment,
} = require("../services/razorpayService");

const {
    sendPaymentConfirmationEmail,
} = require("../services/emailService");

// Validate and find a booking using its separate payment token.
const findBookingByPaymentToken = async (token) => {
    if (
        typeof token !== "string" ||
        !/^[a-f0-9]{64}$/i.test(token)
    ) {
        return {
            error: {
                status: 400,
                message: "Invalid payment link.",
            },
        };
    }

    const tokenHash = hashPaymentToken(token);

    const booking = await Booking.findOne({
        paymentTokenHash: tokenHash,
    })
        .select("+paymentTokenHash")
        .populate("service", "name");

    if (!booking) {
        return {
            error: {
                status: 404,
                message: "Payment link is invalid.",
            },
        };
    }

    if (
        !booking.paymentTokenExpiresAt ||
        booking.paymentTokenExpiresAt < new Date()
    ) {
        return {
            error: {
                status: 410,
                message: "This payment link has expired.",
            },
        };
    }

    if (booking.status !== "Approved") {
        return {
            error: {
                status: 400,
                message: "This booking is not approved for payment.",
            },
        };
    }

    return { booking };
};

// Convert the approved booking price into paise.
const getBookingAmountPaise = (booking) => {
    const price = Number(booking.finalPrice);

    if (!Number.isFinite(price) || price <= 0) {
        throw new Error("The approved booking amount is invalid.");
    }

    const amountPaise = Math.round(price * 100);

    if (
        !Number.isSafeInteger(amountPaise) ||
        amountPaise <= 0 ||
        Math.abs(price * 100 - amountPaise) > 0.000001
    ) {
        throw new Error("The approved booking amount is invalid.");
    }

    return amountPaise;
};

// Send the confirmation email only for the request that
// successfully changed the booking from unpaid to Paid.
const sendPaymentEmailForNewlyPaidBooking = async (booking) => {
    try {
        await sendPaymentConfirmationEmail({
            booking,
            serviceName:
                booking.service?.name || "Healthcare Service",
        });

        await Booking.findByIdAndUpdate(booking._id, {
            $set: {
                paymentEmailStatus: "Sent",
                paymentEmailSentAt: new Date(),
            },
        });

        booking.paymentEmailStatus = "Sent";

        return "Sent";
    } catch (emailError) {
        console.error(
            "Payment confirmation email failed:",
            emailError.message
        );

        await Booking.findByIdAndUpdate(booking._id, {
            $set: {
                paymentEmailStatus: "Failed",
            },
        });

        booking.paymentEmailStatus = "Failed";

        return "Failed";
    }
};

// Atomically record a captured payment.
//
// Both Checkout verification and the webhook use this function.
// Only one request can successfully transition the booking to Paid.
const recordCapturedPayment = async ({
    bookingId,
    orderId,
    paymentId,
    amountPaise,
}) => {
    const paidBooking = await Booking.findOneAndUpdate(
        {
            _id: bookingId,
            paymentOrderId: orderId,
            paymentOrderAmountPaise: amountPaise,
            paymentStatus: {
                $nin: ["Paid", "Refunded"],
            },
            paymentId: null,
        },
        {
            $set: {
                paymentStatus: "Paid",
                paymentId,
                paymentAmountPaise: amountPaise,
                paymentCurrency: "INR",
                paymentPaidAt: new Date(),
                paymentEmailStatus: "Pending",
            },
        },
        {
            new: true,
        }
    ).populate("service", "name");

    if (paidBooking) {
        return {
            booking: paidBooking,
            newlyPaid: true,
            alreadyPaid: false,
        };
    }

    const latestBooking = await Booking.findById(
        bookingId
    ).populate("service", "name");

    if (
        latestBooking?.paymentStatus === "Paid" &&
        latestBooking.paymentId === paymentId
    ) {
        return {
            booking: latestBooking,
            newlyPaid: false,
            alreadyPaid: true,
        };
    }

    return {
        booking: latestBooking,
        newlyPaid: false,
        alreadyPaid: false,
    };
};

// GET /api/payments/:token
// Return limited public payment information.
const getPaymentDetails = async (req, res, next) => {
    try {
        const result = await findBookingByPaymentToken(
            req.params.token
        );

        if (result.error) {
            return res.status(result.error.status).json({
                success: false,
                message: result.error.message,
            });
        }

        const { booking } = result;
        const amountPaise = getBookingAmountPaise(booking);

        return res.status(200).json({
            success: true,
            booking: {
                service: booking.service?.name || "Healthcare Service",
                requestedDate: booking.requestedDate,
                duration: booking.duration,
                finalPrice: booking.finalPrice,
                amountPaise,
                currency: "INR",
                paymentStatus: booking.paymentStatus,
                paymentEmailStatus: booking.paymentEmailStatus,
            },
            razorpayKeyId: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/payments/:token/order
// Create an order using the amount stored in the database.
const createPaymentOrder = async (req, res, next) => {
    try {
        const result = await findBookingByPaymentToken(
            req.params.token
        );

        if (result.error) {
            return res.status(result.error.status).json({
                success: false,
                message: result.error.message,
            });
        }

        const { booking } = result;

        if (booking.paymentStatus === "Paid") {
            return res.status(409).json({
                success: false,
                message: "This booking has already been paid.",
            });
        }

        const amountPaise = getBookingAmountPaise(booking);

        // Reuse the existing order when the approved amount is unchanged.
        if (booking.paymentOrderId) {
            if (
                booking.paymentOrderAmountPaise !== amountPaise
            ) {
                return res.status(409).json({
                    success: false,
                    message: "The payment amount has changed. Please contact support.",
                });
            }

            return res.status(200).json({
                success: true,
                message: "Existing payment order retrieved.",
                order: {
                    id: booking.paymentOrderId,
                    amount: amountPaise,
                    currency: "INR",
                },
                razorpayKeyId: process.env.RAZORPAY_KEY_ID,
            });
        }

        const razorpayOrder = await createRazorpayOrder({
            bookingId: booking._id,
            amountPaise,
        });

        const updatedBooking = await Booking.findOneAndUpdate(
            {
                _id: booking._id,
                paymentOrderId: null,
                paymentStatus: { $ne: "Paid" },
            },
            {
                $set: {
                    paymentOrderId: razorpayOrder.id,
                    paymentOrderAmountPaise: amountPaise,
                    paymentStatus: "Pending",
                },
            },
            {
                new: true,
            }
        );

        if (!updatedBooking) {
            const latestBooking = await Booking.findById(
                booking._id
            );

            if (latestBooking?.paymentStatus === "Paid") {
                return res.status(409).json({
                    success: false,
                    message: "This booking has already been paid.",
                });
            }

            if (
                latestBooking?.paymentOrderId &&
                latestBooking.paymentOrderAmountPaise === amountPaise
            ) {
                return res.status(200).json({
                    success: true,
                    message: "Existing payment order retrieved.",
                    order: {
                        id: latestBooking.paymentOrderId,
                        amount: amountPaise,
                        currency: "INR",
                    },
                    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
                });
            }

            return res.status(409).json({
                success: false,
                message: "Unable to create the payment order. Please retry.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Payment order created successfully.",
            order: {
                id: razorpayOrder.id,
                amount: amountPaise,
                currency: "INR",
            },
            razorpayKeyId: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/payments/:token/verify
// Verify Checkout signature and independently confirm payment with Razorpay.
const verifyPayment = async (req, res, next) => {
    try {
        const result = await findBookingByPaymentToken(
            req.params.token
        );

        if (result.error) {
            return res.status(result.error.status).json({
                success: false,
                message: result.error.message,
            });
        }

        const { booking } = result;

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification details are incomplete.",
            });
        }

        if (booking.paymentStatus === "Paid") {
            if (booking.paymentId === razorpay_payment_id) {
                return res.status(200).json({
                    success: true,
                    message: "Payment has already been verified.",
                    paymentStatus: "Paid",
                    paymentEmailStatus: booking.paymentEmailStatus,
                });
            }

            return res.status(409).json({
                success: false,
                message: "This booking has already been paid.",
            });
        }

        if (
            !booking.paymentOrderId ||
            booking.paymentOrderId !== razorpay_order_id
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment order does not match this booking.",
            });
        }

        const expectedAmount = getBookingAmountPaise(booking);

        if (
            booking.paymentOrderAmountPaise !== expectedAmount
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment amount does not match the approved booking amount.",
            });
        }

        const signatureIsValid = verifyPaymentSignature({
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            signature: razorpay_signature,
        });

        if (!signatureIsValid) {
            return res.status(400).json({
                success: false,
                message: "Payment signature verification failed.",
            });
        }

        const razorpayPayment = await fetchRazorpayPayment(
            razorpay_payment_id
        );

        if (
            razorpayPayment.order_id !== booking.paymentOrderId ||
            razorpayPayment.amount !== expectedAmount ||
            razorpayPayment.currency !== "INR" ||
            razorpayPayment.status !== "captured" ||
            razorpayPayment.captured !== true
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment is not successfully captured or its details do not match.",
            });
        }

        const paymentResult = await recordCapturedPayment({
            bookingId: booking._id,
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            amountPaise: expectedAmount,
        });

        if (!paymentResult.newlyPaid) {
            if (paymentResult.alreadyPaid) {
                return res.status(200).json({
                    success: true,
                    message: "Payment has already been verified.",
                    paymentStatus: "Paid",
                    paymentEmailStatus:
                        paymentResult.booking.paymentEmailStatus,
                });
            }

            return res.status(409).json({
                success: false,
                message: "Payment verification could not be completed. Please contact support.",
            });
        }

        const emailStatus =
            await sendPaymentEmailForNewlyPaidBooking(
                paymentResult.booking
            );

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully.",
            paymentStatus: "Paid",
            paymentEmailStatus: emailStatus,
        });
    } catch (error) {
        return next(error);
    }
};

// POST /api/payments/webhook
// Razorpay sends the original request body and its signature.
// This route must use express.raw() before the global JSON parser.
const handlePaymentWebhook = async (req, res) => {
    let webhookEventRecord = null;

    try {
        const signature =
            req.headers["x-razorpay-signature"];

        const eventId =
            req.headers["x-razorpay-event-id"];

        if (
            !Buffer.isBuffer(req.body) ||
            !signature ||
            !eventId ||
            typeof eventId !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook request.",
            });
        }

        const signatureIsValid = verifyWebhookSignature({
            rawBody: req.body,
            signature,
        });

        if (!signatureIsValid) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook signature.",
            });
        }

        let payload;

        try {
            payload = JSON.parse(req.body.toString("utf8"));
        } catch {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook payload.",
            });
        }

        if (
            typeof payload.event !== "string" ||
            !payload.event
        ) {
            return res.status(400).json({
                success: false,
                message: "Webhook event type is missing.",
            });
        }

        const paymentEntity =
            payload.payload?.payment?.entity || null;

        // First delivery: create a unique event record.
        try {
            webhookEventRecord =
                await PaymentWebhookEvent.create({
                    eventId,
                    event: payload.event,
                    paymentId: paymentEntity?.id || null,
                    orderId: paymentEntity?.order_id || null,
                    status: "Processing",
                    attempts: 1,
                });
        } catch (createError) {
            if (createError.code !== 11000) {
                throw createError;
            }

            // Duplicate delivery: acknowledge an event already processed
            // or currently being handled.
            const existingEvent =
                await PaymentWebhookEvent.findOne({ eventId });

            if (!existingEvent) {
                throw createError;
            }

            if (
                existingEvent.status === "Processed" ||
                existingEvent.status === "Processing"
            ) {
                return res.status(200).json({
                    success: true,
                    message: "Webhook event already received.",
                });
            }

            // Permit Razorpay to retry a previously failed event.
            webhookEventRecord =
                await PaymentWebhookEvent.findOneAndUpdate(
                    {
                        _id: existingEvent._id,
                        status: "Failed",
                    },
                    {
                        $set: {
                            status: "Processing",
                            event: payload.event,
                            paymentId: paymentEntity?.id || null,
                            orderId: paymentEntity?.order_id || null,
                            lastError: null,
                        },
                        $inc: {
                            attempts: 1,
                        },
                    },
                    {
                        new: true,
                    }
                );

            if (!webhookEventRecord) {
                return res.status(200).json({
                    success: true,
                    message: "Webhook event is already being handled.",
                });
            }
        }

        // Ignore event types that are not part of this integration.
        if (
            payload.event !== "payment.captured" &&
            payload.event !== "payment.failed"
        ) {
            await PaymentWebhookEvent.findByIdAndUpdate(
                webhookEventRecord._id,
                {
                    $set: {
                        status: "Processed",
                        processedAt: new Date(),
                        lastError: null,
                    },
                }
            );

            return res.status(200).json({
                success: true,
                message: "Webhook event acknowledged.",
            });
        }

        if (
            !paymentEntity ||
            !paymentEntity.id ||
            !paymentEntity.order_id
        ) {
            throw new Error("Payment details are missing from the webhook.");
        }

        const booking = await Booking.findOne({
            paymentOrderId: paymentEntity.order_id,
        }).populate("service", "name");

        if (!booking) {
            // This event does not belong to a known booking.
            await PaymentWebhookEvent.findByIdAndUpdate(
                webhookEventRecord._id,
                {
                    $set: {
                        status: "Processed",
                        processedAt: new Date(),
                        lastError: null,
                    },
                }
            );

            return res.status(200).json({
                success: true,
                message: "Webhook event acknowledged.",
            });
        }

        if (payload.event === "payment.captured") {
            const expectedAmount = getBookingAmountPaise(booking);

            // Never mark a payment Paid using an unexpected amount,
            // currency, order, or non-captured payment.
            if (
                paymentEntity.order_id !== booking.paymentOrderId ||
                paymentEntity.amount !== expectedAmount ||
                paymentEntity.amount !==
                    booking.paymentOrderAmountPaise ||
                paymentEntity.currency !== "INR" ||
                paymentEntity.status !== "captured" ||
                paymentEntity.captured !== true
            ) {
                throw new Error(
                    "Captured payment details do not match the booking."
                );
            }

            const paymentResult = await recordCapturedPayment({
                bookingId: booking._id,
                orderId: paymentEntity.order_id,
                paymentId: paymentEntity.id,
                amountPaise: expectedAmount,
            });

            if (paymentResult.newlyPaid) {
                await sendPaymentEmailForNewlyPaidBooking(
                    paymentResult.booking
                );
            } else if (!paymentResult.alreadyPaid) {
                // Do not overwrite a different successful payment
                // or a refunded booking.
                throw new Error(
                    "The booking could not be updated with this captured payment."
                );
            }
        }

        if (payload.event === "payment.failed") {
            // A late failure event must never overwrite Paid or Refunded.
            await Booking.findOneAndUpdate(
                {
                    _id: booking._id,
                    paymentOrderId: paymentEntity.order_id,
                    paymentStatus: {
                        $in: ["Pending", "Failed"],
                    },
                    paymentId: null,
                },
                {
                    $set: {
                        paymentStatus: "Failed",
                    },
                }
            );
        }

        await PaymentWebhookEvent.findByIdAndUpdate(
            webhookEventRecord._id,
            {
                $set: {
                    status: "Processed",
                    processedAt: new Date(),
                    lastError: null,
                },
            }
        );

        return res.status(200).json({
            success: true,
            message: "Webhook processed successfully.",
        });
    } catch (error) {
        console.error(
            "Razorpay webhook processing failed:",
            error.message
        );

        if (webhookEventRecord) {
            try {
                await PaymentWebhookEvent.findByIdAndUpdate(
                    webhookEventRecord._id,
                    {
                        $set: {
                            status: "Failed",
                            lastError: error.message.slice(0, 1000),
                        },
                    }
                );
            } catch (updateError) {
                console.error(
                    "Could not update webhook event status:",
                    updateError.message
                );
            }
        }

        // A 5xx response allows Razorpay to retry the webhook.
        return res.status(500).json({
            success: false,
            message: "Webhook processing failed.",
        });
    }
};

module.exports = {
    getPaymentDetails,
    createPaymentOrder,
    verifyPayment,
    handlePaymentWebhook,
};
