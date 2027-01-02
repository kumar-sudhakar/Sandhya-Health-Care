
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

// Send booking approval email
const sendBookingApprovalEmail = async ({
    booking,
    serviceName,
    verificationURL,
    qrCodeDataURL,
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

    const customerName = escapeHTML(booking.customerName);
    const safeServiceName = escapeHTML(serviceName);
    const safeDuration = escapeHTML(booking.duration);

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

        subject: "Your Healthcare Booking Has Been Approved",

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
                    <p><strong>Status:</strong> Approved</p>
                </div>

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
                        href="${verificationURL}"
                        style="
                            display: inline-block;
                            background: #0f766e;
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
    sendContactEmail,
};
