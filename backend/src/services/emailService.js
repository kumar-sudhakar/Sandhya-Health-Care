
const nodemailer = require("nodemailer");

// Create Gmail transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Escape HTML values before inserting them into an email
const escapeHTML = (value = "") => {
    return String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[character];
    });
};

// Format Indian currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
    }).format(amount);
};

// Send booking approval email with payment link and QR verification
const sendBookingApprovalEmail = async ({
    booking,
    serviceName,
    verificationURL,
    qrCodeDataURL,
    paymentURL,
}) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error("Email credentials are not configured.");
    }

    if (!booking.email) {
        throw new Error("Customer email address is missing.");
    }

    if (!verificationURL || !qrCodeDataURL) {
        throw new Error("Booking verification details are missing.");
    }

    if (!paymentURL) {
        throw new Error("Secure payment link is missing.");
    }

    if (
        typeof booking.finalPrice !== "number" ||
        !Number.isFinite(booking.finalPrice) ||
        booking.finalPrice <= 0
    ) {
        throw new Error("A valid approved payment amount is required.");
    }

    const customerName = escapeHTML(booking.customerName);
    const safeServiceName = escapeHTML(serviceName);
    const safeDuration = escapeHTML(booking.duration);
    const safeVerificationURL = escapeHTML(verificationURL);
    const safePaymentURL = escapeHTML(paymentURL);

    const formattedAmount = formatCurrency(booking.finalPrice);
    const safeAmount = escapeHTML(formattedAmount);

    const requestedDate = new Date(
        booking.requestedDate
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const safeRequestedDate = escapeHTML(requestedDate);

    const qrBase64 = qrCodeDataURL.split(",")[1];

    if (!qrBase64) {
        throw new Error("Invalid QR code image.");
    }

    const mailOptions = {
        from: {
            name: "Sandhya Health Care Services Private Limited",
            address: process.env.EMAIL_USER,
        },

        to: booking.email,

        subject: "Your Healthcare Booking Has Been Approved - Payment Required",

        html: `
            <div style="
                font-family: Arial, sans-serif;
                max-width: 600px;
                margin: auto;
                padding: 25px;
                color: #334155;
                border: 1px solid #e2e8f0;
                border-radius: 10px;
            ">
                <h2 style="color: #0f766e;">
                    Sandhya Health Care Services Private Limited
                </h2>

                <h3>Booking Approved!</h3>

                <p>Hello ${customerName},</p>

                <p>
                    Your healthcare service booking has been
                    successfully approved.
                </p>

                <div style="
                    background: #f8fafc;
                    padding: 18px;
                    border-radius: 8px;
                    margin: 20px 0;
                ">
                    <p><strong>Service:</strong> ${safeServiceName}</p>
                    <p><strong>Requested Date:</strong> ${safeRequestedDate}</p>
                    <p><strong>Duration:</strong> ${safeDuration}</p>
                    <p><strong>Booking Status:</strong> Approved</p>
                    <p><strong>Approved Amount:</strong> ${safeAmount}</p>
                    <p><strong>Payment Status:</strong> Pending</p>
                </div>

                <h3>Complete Your Payment</h3>

                <p>
                    To confirm your booking, please complete
                    the full payment of ${safeAmount}.
                </p>

                <p style="text-align: center; margin: 25px 0;">
                    <a
                        href="${safePaymentURL}"
                        style="
                            display: inline-block;
                            background: #0f766e;
                            color: #ffffff;
                            padding: 14px 24px;
                            text-decoration: none;
                            border-radius: 6px;
                            font-weight: bold;
                        "
                    >
                        Pay Now
                    </a>
                </p>

                <p style="font-size: 13px; color: #64748b;">
                    Please use the secure payment link above.
                    Your payment will be confirmed after
                    verification by our server.
                </p>

                <hr style="border: 0; border-top: 1px solid #e2e8f0;">

                <h3>Booking Verification QR Code</h3>

                <p>
                    You can scan this QR code to verify your
                    booking status.
                </p>

                <div style="text-align: center;">
                    <img
                        src="cid:bookingqr"
                        alt="Booking Verification QR Code"
                        width="220"
                        height="220"
                    />
                </div>

                <p style="text-align: center;">
                    <a
                        href="${safeVerificationURL}"
                        style="
                            display: inline-block;
                            background: #475569;
                            color: white;
                            padding: 12px 20px;
                            text-decoration: none;
                            border-radius: 6px;
                        "
                    >
                        Verify Your Booking
                    </a>
                </p>

                <p>
                    For assistance regarding your booking,
                    please contact Sandhya Health Care Services Private Limited.
                </p>

                <hr style="border: 0; border-top: 1px solid #e2e8f0;">

                <p style="font-size: 12px; color: #64748b;">
                    Sandhya Health Care Services Private Limited<br>
                    Care at Your Doorstep
                </p>
            </div>
        `,

        attachments: [
            {
                filename: "booking-verification-qr.png",
                content: qrBase64,
                encoding: "base64",
                cid: "bookingqr",
            },
        ],
    };

    const info = await transporter.sendMail(mailOptions);

    return {
        messageId: info.messageId,
        accepted: info.accepted,
    };
};

// Send payment confirmation email after verified payment
const sendPaymentConfirmationEmail = async ({
    booking,
    serviceName,
}) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error("Email credentials are not configured.");
    }

    if (!booking.email) {
        throw new Error("Customer email address is missing.");
    }

    if (
        booking.paymentStatus !== "Paid" ||
        !booking.paymentId ||
        !Number.isSafeInteger(booking.paymentAmountPaise) ||
        booking.paymentAmountPaise <= 0
    ) {
        throw new Error(
            "Verified payment details are required for confirmation."
        );
    }

    const customerName = escapeHTML(booking.customerName);
    const safeServiceName = escapeHTML(serviceName);
    const safePaymentId = escapeHTML(booking.paymentId);

    const amountInRupees = booking.paymentAmountPaise / 100;
    const formattedAmount = formatCurrency(amountInRupees);
    const safeAmount = escapeHTML(formattedAmount);

    const paymentDate = booking.paymentPaidAt
        ? new Date(booking.paymentPaidAt)
        : new Date();

    const formattedPaymentDate = paymentDate.toLocaleString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
    });

    const safePaymentDate = escapeHTML(formattedPaymentDate);

    const mailOptions = {
        from: {
            name: "Sandhya Health Care Services Private Limited",
            address: process.env.EMAIL_USER,
        },

        to: booking.email,

        subject: "Payment Successful - Sandhya Health Care Services",

        text: `
Hello ${booking.customerName},

Your payment has been successfully verified.

Service: ${serviceName}
Amount Paid: ${formattedAmount}
Payment ID: ${booking.paymentId}
Payment Date: ${formattedPaymentDate}
Payment Status: Successful

Thank you for choosing Sandhya Health Care Services Private Limited.

Care at Your Doorstep
        `,

        html: `
            <div style="
                font-family: Arial, sans-serif;
                max-width: 600px;
                margin: auto;
                padding: 25px;
                color: #334155;
                border: 1px solid #e2e8f0;
                border-radius: 10px;
            ">
                <h2 style="color: #0f766e;">
                    Sandhya Health Care Services Private Limited
                </h2>

                <h3 style="color: #15803d;">
                    Payment Successful!
                </h3>

                <p>Hello ${customerName},</p>

                <p>
                    We have successfully verified your payment.
                    Your payment confirmation details are below.
                </p>

                <div style="
                    background: #f0fdf4;
                    padding: 18px;
                    border-radius: 8px;
                    margin: 20px 0;
                    border: 1px solid #bbf7d0;
                ">
                    <p>
                        <strong>Payment Status:</strong>
                        <span style="color: #15803d;">
                            Successful
                        </span>
                    </p>

                    <p><strong>Service:</strong> ${safeServiceName}</p>
                    <p><strong>Amount Paid:</strong> ${safeAmount}</p>
                    <p><strong>Payment ID:</strong> ${safePaymentId}</p>
                    <p><strong>Payment Date:</strong> ${safePaymentDate}</p>
                </div>

                <p>
                    Thank you for choosing Sandhya Health Care
                    Services Private Limited. We appreciate your trust.
                </p>

                <p>
                    For assistance, please contact our team.
                </p>

                <hr style="border: 0; border-top: 1px solid #e2e8f0;">

                <p style="font-size: 12px; color: #64748b;">
                    Sandhya Health Care Services Private Limited<br>
                    Care at Your Doorstep
                </p>
            </div>
        `,
    };

    // SMTP diagnostics for payment confirmation emails
    const startedAt = Date.now();

    try {
        const info = await transporter.sendMail(mailOptions);

        console.log("[Email] Payment confirmation SMTP result:", {
            durationMs: Date.now() - startedAt,
            acceptedCount: info.accepted?.length || 0,
            rejectedCount: info.rejected?.length || 0,
            messageIdReceived: Boolean(info.messageId),
        });

        if (!info.accepted || info.accepted.length === 0) {
            throw new Error(
                "SMTP did not accept the payment confirmation recipient."
            );
        }

        return {
            messageId: info.messageId,
            accepted: info.accepted,
        };
    } catch (error) {
        console.error("[Email] Payment confirmation SMTP diagnostic:", {
            code: error.code || null,
            command: error.command || null,
            responseCode: error.responseCode || null,
            syscall: error.syscall || null,
            durationMs: Date.now() - startedAt,
            message: error.message,
        });

        throw error;
    }
};

// Send general contact enquiry email
const sendContactEmail = async ({
    name,
    email,
    phone,
    subject,
    message,
}) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error("Email credentials are not configured.");
    }

    const safeName = escapeHTML(name);
    const safeEmail = escapeHTML(email);
    const safePhone = escapeHTML(phone || "Not provided");
    const safeSubject = escapeHTML(subject);
    const safeMessage = escapeHTML(message).replace(/\n/g, "<br>");

    const mailOptions = {
        from: {
            name: "Sandhya Health Care Services Website",
            address: process.env.EMAIL_USER,
        },

        to: process.env.EMAIL_USER,

        replyTo: {
            name,
            address: email,
        },

        subject: `Website Enquiry: ${subject}`,

        text: `
New contact enquiry

Name: ${name}
Email: ${email}
Phone: ${phone || "Not provided"}
Subject: ${subject}

Message:
${message}
        `,

        html: `
            <div style="
                font-family: Arial, sans-serif;
                max-width: 600px;
                margin: auto;
                padding: 25px;
                color: #334155;
                border: 1px solid #e2e8f0;
                border-radius: 10px;
            ">
                <h2 style="color: #0f766e;">
                    Sandhya Health Care Services Private Limited
                </h2>

                <h3>New Website Contact Enquiry</h3>

                <div style="
                    background: #f8fafc;
                    padding: 18px;
                    border-radius: 8px;
                    margin: 20px 0;
                ">
                    <p><strong>Name:</strong> ${safeName}</p>
                    <p><strong>Email:</strong> ${safeEmail}</p>
                    <p><strong>Phone:</strong> ${safePhone}</p>
                    <p><strong>Subject:</strong> ${safeSubject}</p>
                </div>

                <h3>Message</h3>

                <p style="
                    line-height: 1.7;
                    white-space: normal;
                    overflow-wrap: anywhere;
                ">
                    ${safeMessage}
                </p>

                <hr style="border: 0; border-top: 1px solid #e2e8f0;">

                <p style="font-size: 12px; color: #64748b;">
                    This enquiry was submitted through the
                    Sandhya Health Care Services Private Limited website.
                </p>
            </div>
        `,
    };

    const info = await transporter.sendMail(mailOptions);

    return {
        messageId: info.messageId,
        accepted: info.accepted,
    };
};

module.exports = {
    sendBookingApprovalEmail,
    sendPaymentConfirmationEmail,
    sendContactEmail,
};
