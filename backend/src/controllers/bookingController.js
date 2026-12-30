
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

module.exports = {
    createBooking,
};
