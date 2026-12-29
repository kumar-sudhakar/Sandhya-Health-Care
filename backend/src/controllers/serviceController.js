
const Service = require("../models/serviceModel");

// Get all active services
const getServices = async (req, res) => {
    try {
        const services = await Service.find({ isActive: true });

        res.status(200).json({
            success: true,
            count: services.length,
            services,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch services",
        });
    }
};

module.exports = { getServices };
