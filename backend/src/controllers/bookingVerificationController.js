
const crypto = require("crypto");
const Booking = require("../models/bookingModel");

// Public booking verification
const verifyBooking = async (req, res) => {
    try {
        const { token } = req.params;

        // Validate token format (64 hexadecimal characters)
        if (!/^[a-f0-9]{64}$/i.test(token)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking verification link.",
            });
        }

        // Hash the received token
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find booking using the token hash
        const booking = await Booking.findOne({
            verificationTokenHash: tokenHash,
        }).populate("service", "name");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking verification link is invalid.",
            });
        }

        // Check token expiration
        if (
            !booking.verificationTokenExpiresAt ||
            booking.verificationTokenExpiresAt < new Date()
        ) {
            return res.status(410).json({
                success: false,
                message: "This booking verification link has expired.",
            });
        }

        // Return only limited public information
        return res.status(200).json({
            success: true,
            message: "Booking verified successfully.",
            booking: {
                service: booking.service?.name || "Healthcare Service",
                status: booking.status,
                requestedDate: booking.requestedDate,
                duration: booking.duration,
                createdAt: booking.createdAt,
            },
        });
    } catch (error) {
        console.error("Booking verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify booking.",
        });
    }
};

module.exports = {
    verifyBooking,
};
