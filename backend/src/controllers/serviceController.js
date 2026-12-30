
const mongoose = require("mongoose");
const Service = require("../models/serviceModel");

// GET all active services
const getServices = async (req, res) => {
    try {
        const services = await Service.find({ isActive: true });

        res.status(200).json({
            success: true,
            count: services.length,
            services,
        });
    } catch (error) {
        console.error("Get services error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch services",
        });
    }
};

// POST create a new service
const createService = async (req, res) => {
    try {
        const { name, description, category, image } = req.body;

        if (!name || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Name, description and category are required",
            });
        }

        if (
            typeof name !== "string" ||
            typeof description !== "string" ||
            typeof category !== "string" ||
            (image !== undefined && typeof image !== "string")
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid field types",
            });
        }

        const service = await Service.create({
            name: name.trim(),
            description: description.trim(),
            category: category.trim(),
            image: image?.trim() || "",
        });

        res.status(201).json({
            success: true,
            message: "Service created successfully",
            service,
        });

    } catch (error) {
        console.error("Create service error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to create service",
        });
    }
};


// PUT update an existing service
const updateService = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, category, image } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const updates = {};

        // Validate and prepare required fields
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Service name cannot be empty",
                });
            }

            updates.name = name.trim();
        }

        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Description cannot be empty",
                });
            }

            updates.description = description.trim();
        }

        if (category !== undefined) {
            if (typeof category !== "string" || !category.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Category cannot be empty",
                });
            }

            updates.category = category.trim();
        }

        // Image is optional, so an empty string is allowed
        if (image !== undefined) {
            if (typeof image !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid image URL",
                });
            }

            updates.image = image.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update",
            });
        }

        const service = await Service.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service,
        });

    } catch (error) {
        console.error("Update service error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update service",
        });
    }
};


// DELETE a service (Soft Delete)
const deleteService = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        // Find service and mark it inactive
        const service = await Service.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Service deleted successfully",
            service,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete service",
        });
    }
};

module.exports = {
    getServices,
    createService,
    updateService,
    deleteService,
};