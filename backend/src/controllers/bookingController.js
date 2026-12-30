
const mongoose = require("mongoose");
const Booking = require("../models/bookingModel");
const Service = require("../models/serviceModel");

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
        } = req.body;

        // Check required fields
        if (
            !service ||
            !customerName ||
            !phone ||
            !address ||
            !city ||
            !pincode ||
            !requestedDate ||
            !duration
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required booking details.",
            });
        }

        // Validate service ID
        if (!mongoose.Types.ObjectId.isValid(service)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID.",
            });
        }

        // Check whether service exists and is active
        const existingService = await Service.findOne({
            _id: service,
            isActive: true,
        });

        if (!existingService) {
            return res.status(404).json({
                success: false,
                message: "Selected service is not available.",
            });
        }

        // Validate phone number
        if (!/^[6-9]\d{9}$/.test(phone.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid 10-digit Indian mobile number.",
            });
        }

        // Validate PIN code
        if (!/^\d{6}$/.test(pincode.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid 6-digit PIN code.",
            });
        }

        // Validate requested date
        const bookingDate = new Date(requestedDate);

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

        // Create booking
        const booking = await Booking.create({
            service,
            customerName,
            phone: phone.trim(),
            email,
            address,
            city,
            pincode: pincode.trim(),
            requestedDate: bookingDate,
            duration,
            preferredStaffGender:
                preferredStaffGender || "No preference",
            patientRequirements,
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

        // Validate booking ID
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

        // Validate final price if provided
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

        booking.status = status;

        if (finalPrice !== undefined && status === "Approved") {
            booking.finalPrice = finalPrice;
        }

        await booking.save();

        return res.status(200).json({
            success: true,
            message: `Booking ${status.toLowerCase()} successfully.`,
            booking,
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