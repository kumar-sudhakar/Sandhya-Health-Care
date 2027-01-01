
const mongoose = require("mongoose");
const Booking = require("../models/bookingModel");
const Service = require("../models/serviceModel");

const {
    generateVerificationToken,
    hashVerificationToken,
    generateBookingQRCode,
} = require("../services/bookingVerificationService");

const {
    sendBookingApprovalEmail,
} = require("../services/emailService");

// Create a new booking
const createBooking = async (req, res) => {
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

        // Validate required fields and their data types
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
        console.error("Create booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit booking request.",
        });
    }
};

// Get all bookings (Admin)
const getAllBookings = async (req, res) => {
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
        console.error("Get all bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch bookings.",
        });
    }
};

// Get a single booking by ID (Admin)
const getBookingById = async (req, res) => {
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
        console.error("Get booking by ID error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch booking details.",
        });
    }
};

// Update booking status (Admin)
const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, finalPrice } = req.body;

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

        // Validate final price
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

        // Generate QR verification for approved bookings only
        if (status === "Approved") {
            const token = generateVerificationToken();
            const tokenHash = hashVerificationToken(token);

            const {
                verificationURL,
                qrCodeDataURL,
            } = await generateBookingQRCode(token);

            const createdAt = new Date();

            // Token expires after one year
            const expiresAt = new Date(
                createdAt.getTime() +
                365 * 24 * 60 * 60 * 1000
            );

            booking.verificationTokenHash = tokenHash;
            booking.verificationTokenCreatedAt = createdAt;
            booking.verificationTokenExpiresAt = expiresAt;

            if (finalPrice !== undefined) {
                booking.finalPrice = finalPrice;
            }

            verification = {
                verificationURL,
                qrCodeDataURL,
                expiresAt,
            };
        }

        // Update booking status
        booking.status = status;

        await booking.save();

        // Send email only after an approval has been saved successfully
        if (status === "Approved" && booking.email) {
            try {
                booking.emailNotificationStatus = "Pending";
                await booking.save();

                const serviceDetails = await Service.findById(
                    booking.service
                ).select("name");

                const emailResult = await sendBookingApprovalEmail({
                    booking,
                    serviceName: serviceDetails?.name || "Healthcare Service",
                    verificationURL: verification.verificationURL,
                    qrCodeDataURL: verification.qrCodeDataURL,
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
                    "Booking email notification failed:",
                    emailError.message
                );

                booking.emailNotificationStatus = "Failed";
                await booking.save();
            }
        }

        // Create a safe booking response without the verification token hash
        const bookingResponse = booking.toObject();

        delete bookingResponse.verificationTokenHash;

        return res.status(200).json({
            success: true,
            message: `Booking ${status.toLowerCase()} successfully.`,
            booking: bookingResponse,
            verification,
        });
    } catch (error) {
        console.error("Update booking status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update booking status.",
        });
    }
};

module.exports = {
    createBooking,
    getAllBookings,
    getBookingById,
    updateBookingStatus,
};
