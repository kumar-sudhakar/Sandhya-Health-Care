
const { sendContactEmail } = require("../services/emailService");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const submitContactForm = async (req, res, next) => {
    try {
        const allowedFields = [
            "name",
            "email",
            "phone",
            "subject",
            "message",
        ];

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact form data.",
            });
        }

        const unexpectedFields = Object.keys(req.body).filter(
            (field) => !allowedFields.includes(field)
        );

        if (unexpectedFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Unexpected fields in contact form.",
            });
        }

        const { name, email, phone = "", subject, message } = req.body;

        // Validate required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof subject !== "string" ||
            typeof message !== "string" ||
            typeof phone !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid contact details.",
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();
        const cleanSubject = subject.trim();
        const cleanMessage = message.trim();

        if (cleanName.length < 2 || cleanName.length > 60) {
            return res.status(400).json({
                success: false,
                message: "Name must be between 2 and 60 characters.",
            });
        }

        if (
            cleanEmail.length > 254 ||
            !EMAIL_REGEX.test(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address.",
            });
        }

        if (
            cleanPhone &&
            !/^[0-9+\-\s()]{7,20}$/.test(cleanPhone)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number.",
            });
        }

        if (
            cleanSubject.length < 3 ||
            cleanSubject.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Subject must be between 3 and 100 characters.",
            });
        }

        if (
            cleanMessage.length < 10 ||
            cleanMessage.length > 3000
        ) {
            return res.status(400).json({
                success: false,
                message: "Message must be between 10 and 3000 characters.",
            });
        }

        await sendContactEmail({
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            subject: cleanSubject,
            message: cleanMessage,
        });

        return res.status(200).json({
            success: true,
            message: "Your message has been sent successfully. Our team will contact you soon.",
        });
    } catch (error) {
        console.error("Contact form submission error:", error);
        return next(error);
    }
};

module.exports = {
    submitContactForm,
};
