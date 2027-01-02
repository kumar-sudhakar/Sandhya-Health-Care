
const mongoose = require("mongoose");

const Booking = require("../models/bookingModel");
const Service = require("../models/serviceModel");

const {
    generateVerificationToken,
    hashVerificationToken,
    generateBookingQRCode,
} = require("../services/bookingVerificationService");

const {
    generatePaymentToken,
    hashPaymentToken,
} = require("../services/razorpayService");

const {
    sendBookingApprovalEmail,
} = require("../services/emailService");

// Create a new booking
const createBooking = async (req, res, next) => {
    try {
        const {
            service,
            customerName,
            phone,
            email,
            address,
            city,
            pincode,
            requestedDate,
            duration,
            preferredStaffGender,
            patientRequirements,
        } = req.body || {};

        const requiredFields = {
            service,
            customerName,
            phone,
            address,
            city,
            pincode,
            requestedDate,
            duration,
        };

        for (const [field, value] of Object.entries(requiredFields)) {
            if (typeof value !== "string" || !value.trim()) {
                return res.status(400).json({
                    success: false,
                    message: `Please provide a valid ${field}.`,
                });
            }
        }

        // Validate optional fields
        if (
            email !== undefined &&
            email !== null &&
            typeof email !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format.",
            });
        }

        if (
            patientRequirements !== undefined &&
            patientRequirements !== null &&
            typeof patientRequirements !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient requirements.",
            });
        }

        if (
            preferredStaffGender !== undefined &&
            !["Male", "Female", "No preference"].includes(
                preferredStaffGender
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid preferred staff gender.",
            });
        }

        // Normalize input
        const cleanName = customerName.trim();
        const cleanPhone = phone.trim();
        const cleanEmail = (email || "").trim().toLowerCase();
        const cleanAddress = address.trim();
        const cleanCity = city.trim();
        const cleanPincode = pincode.trim();
        const cleanDuration = duration.trim();
        const cleanRequirements = (patientRequirements || "").trim();

        // Validate input lengths
        if (cleanName.length < 2 || cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Customer name must be between 2 and 100 characters.",
            });
        }

        if (cleanEmail.length > 254) {
            return res.status(400).json({
                success: false,
                message: "Email address is too long.",
            });
        }

        if (
            cleanEmail &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address.",
            });
        }

        if (cleanAddress.length < 5 || cleanAddress.length > 300) {
            return res.status(400).json({
                success: false,
                message: "Address must be between 5 and 300 characters.",
            });
        }

        if (cleanCity.length < 2 || cleanCity.length > 100) {
            return res.status(400).json({
                success: false,
                message: "City must be between 2 and 100 characters.",
            });
        }

        if (cleanDuration.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Duration must not exceed 50 characters.",
            });
        }

        if (cleanRequirements.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Patient requirements must not exceed 1000 characters.",
            });
        }

        // Validate Indian mobile number
        if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid 10-digit Indian mobile number.",
            });
        }

        // Validate Indian PIN code
        if (!/^[1-9]\d{5}$/.test(cleanPincode)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid 6-digit Indian PIN code.",
            });
        }

        // Validate service ID
        if (!mongoose.Types.ObjectId.isValid(service.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID.",
            });
        }

        // Check whether service exists and is active
        const existingService = await Service.findOne({
            _id: service.trim(),
            isActive: true,
        });

        if (!existingService) {
            return res.status(404).json({
                success: false,
                message: "Selected service is not available.",
            });
        }

        // Validate requested date
        let bookingDate;

        if (/^\d{4}-\d{2}-\d{2}$/.test(requestedDate.trim())) {
            const [year, month, day] = requestedDate
                .trim()
                .split("-")
                .map(Number);

            bookingDate = new Date(year, month - 1, day);

            // Reject impossible calendar dates
            if (
                bookingDate.getFullYear() !== year ||
                bookingDate.getMonth() !== month - 1 ||
                bookingDate.getDate() !== day
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid requested date.",
                });
            }

            // Compare calendar dates, allowing today's date
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (bookingDate < today) {
                return res.status(400).json({
                    success: false,
                    message: "Requested date cannot be in the past.",
                });
            }
        } else {
            bookingDate = new Date(requestedDate);

            if (Number.isNaN(bookingDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid requested date.",
                });
            }

            if (bookingDate < new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Requested date cannot be in the past.",
                });
            }
        }

        // Create booking
        const booking = await Booking.create({
            service: service.trim(),
            customerName: cleanName,
            phone: cleanPhone,
            email: cleanEmail,
            address: cleanAddress,
            city: cleanCity,
            pincode: cleanPincode,
            requestedDate: bookingDate,
            duration: cleanDuration,
            preferredStaffGender:
                preferredStaffGender || "No preference",
            patientRequirements: cleanRequirements,
        });

        return res.status(201).json({
            success: true,
            message: "Booking request submitted successfully.",
            booking,
        });
    } catch (error) {
        return next(error);
    }
};

// Get all bookings (Admin)
const getAllBookings = async (req, res, next) => {
    try {
        const bookings = await Booking.find()
            .populate("service", "name category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings,
        });
    } catch (error) {
        return next(error);
    }
};

// Get a single booking by ID (Admin)
const getBookingById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID.",
            });
        }

        const booking = await Booking.findById(id)
            .populate("service", "name category");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }

        return res.status(200).json({
            success: true,
            booking,
        });
    } catch (error) {
        return next(error);
    }
};

// Update booking status (Admin)
const updateBookingStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, finalPrice } = req.body || {};

        // Validate booking ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID.",
            });
        }

        // Validate status
        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Approved or Rejected.",
            });
        }

        // Validate supplied final price
        if (finalPrice !== undefined) {
            if (
                typeof finalPrice !== "number" ||
                !Number.isFinite(finalPrice) ||
                finalPrice < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Final price must be a valid non-negative number.",
                });
            }
        }

        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }

        // Only Pending bookings can be reviewed
        if (booking.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending bookings can be updated.",
            });
        }

        let verification = null;
        let approvalPaymentURL = null;

        // Generate QR verification and payment access for approved bookings
        if (status === "Approved") {
            // Require customer email before approval
            if (
                typeof booking.email !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A valid customer email is required before approving this booking. Please obtain the customer's email address first.",
                });
            }

            // Full payment requires a positive approved amount
            if (
                typeof finalPrice !== "number" ||
                !Number.isFinite(finalPrice) ||
                finalPrice <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a final booking price greater than ₹0 before approving.",
                });
            }

            // Validate amount in paise
            const amountPaise = Math.round(finalPrice * 100);

            if (
                !Number.isSafeInteger(amountPaise) ||
                amountPaise <= 0 ||
                Math.abs(finalPrice * 100 - amountPaise) > 0.000001
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid booking price with no more than two decimal places.",
                });
            }

            // Validate frontend URL
            const frontendURL = process.env.FRONTEND_URL;

            if (
                typeof frontendURL !== "string" ||
                !/^https?:\/\/[^/]+/i.test(frontendURL.trim())
            ) {
                return res.status(500).json({
                    success: false,
                    message: "Frontend URL is not configured correctly on the backend.",
                });
            }

            const cleanFrontendURL = frontendURL
                .trim()
                .replace(/\/+$/, "");

            // Generate independent security tokens
            const verificationToken = generateVerificationToken();
            const paymentToken = generatePaymentToken();

            const verificationTokenHash =
                hashVerificationToken(verificationToken);

            const paymentTokenHash =
                hashPaymentToken(paymentToken);

            // Generate QR verification
            const {
                verificationURL,
                qrCodeDataURL,
            } = await generateBookingQRCode(verificationToken);

            const createdAt = new Date();

            // QR verification expires after one year
            const verificationExpiresAt = new Date(
                createdAt.getTime() +
                365 * 24 * 60 * 60 * 1000
            );

            // Payment link expires after seven days
            const paymentExpiresAt = new Date(
                createdAt.getTime() +
                7 * 24 * 60 * 60 * 1000
            );

            // Generate payment URL using the raw token
            const paymentURL =
                `${cleanFrontendURL}/booking/payment/${paymentToken}`;

            approvalPaymentURL = paymentURL;

            // Save only token hashes in MongoDB
            booking.verificationTokenHash = verificationTokenHash;
            booking.verificationTokenCreatedAt = createdAt;
            booking.verificationTokenExpiresAt = verificationExpiresAt;

            booking.paymentTokenHash = paymentTokenHash;
            booking.paymentTokenCreatedAt = createdAt;
            booking.paymentTokenExpiresAt = paymentExpiresAt;

            // Initialize payment information
            booking.paymentStatus = "Not Initiated";
            booking.paymentOrderId = null;
            booking.paymentOrderAmountPaise = null;
            booking.paymentId = null;
            booking.paymentAmountPaise = null;
            booking.paymentCurrency = "INR";
            booking.paymentPaidAt = null;
            booking.paymentEmailStatus = "Not Sent";
            booking.paymentEmailSentAt = null;

            booking.finalPrice = finalPrice;

            verification = {
                verificationURL,
                qrCodeDataURL,
                expiresAt: verificationExpiresAt,
            };

            booking.emailNotificationStatus = "Pending";
        }

        // Update booking status
        booking.status = status;

        await booking.save();

        // Send approval email after successful database save
        if (status === "Approved") {
            try {
                const serviceDetails = await Service.findById(
                    booking.service
                ).select("name");

                const emailResult = await sendBookingApprovalEmail({
                    booking,
                    serviceName:
                        serviceDetails?.name || "Healthcare Service",
                    verificationURL: verification.verificationURL,
                    qrCodeDataURL: verification.qrCodeDataURL,
                    paymentURL: approvalPaymentURL,
                });

                booking.emailNotificationStatus = "Sent";
                booking.emailNotificationSentAt = new Date();

                await booking.save();

                console.log(
                    "Booking approval email sent:",
                    emailResult.messageId
                );
            } catch (emailError) {
                console.error(
                    "Booking approval email failed:",
                    emailError.message
                );

                booking.emailNotificationStatus = "Failed";
                await booking.save();
            }
        }

        // Remove sensitive token hashes from response
        const bookingResponse = booking.toObject();

        delete bookingResponse.verificationTokenHash;
        delete bookingResponse.paymentTokenHash;

        return res.status(200).json({
            success: true,
            message:
                status === "Approved"
                    ? "Booking approved. Payment instructions have been sent to the customer by email."
                    : "Booking rejected successfully.",
            booking: bookingResponse,
            verification,
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createBooking,
    getAllBookings,
    getBookingById,
    updateBookingStatus,
};
