
const mongoose = require("mongoose");
const Service = require("../models/serviceModel");

const CREATE_FIELDS = ["name", "description", "category", "image"];
const UPDATE_FIELDS = ["name", "description", "category", "image"];

const hasOnlyAllowedFields = (body, allowedFields) =>
    Object.keys(body).every((field) => allowedFields.includes(field));

const validateText = (value, min, max) =>
    typeof value === "string" &&
    value.trim().length >= min &&
    value.trim().length <= max;

const isValidImageUrl = (value) => {
    if (typeof value !== "string") return false;

    if (!value.trim()) return true;

    try {
        const url = new URL(value.trim());

        return (
            ["http:", "https:"].includes(url.protocol) &&
            Boolean(url.hostname) &&
            !url.username &&
            !url.password
        );
    } catch {
        return false;
    }
};

const isDuplicateServiceError = (error) =>
    error.code === 11000 && error.keyPattern?.name;

// GET all active services
const getServices = async (req, res) => {
    try {
        const services = await Service.find({ isActive: true });

        return res.status(200).json({
            success: true,
            count: services.length,
            services,
        });
    } catch (error) {
        console.error("Get services error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch services",
        });
    }
};

// POST create a new service
const createService = async (req, res) => {
    try {
        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            !hasOnlyAllowedFields(req.body, CREATE_FIELDS)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid service creation request.",
            });
        }

        const { name, description, category, image } = req.body;

        if (!validateText(name, 2, 100)) {
            return res.status(400).json({
                success: false,
                message: "Service name must contain 2–100 characters.",
            });
        }

        if (!validateText(description, 10, 2000)) {
            return res.status(400).json({
                success: false,
                message: "Description must contain 10–2000 characters.",
            });
        }

        if (!validateText(category, 2, 60)) {
            return res.status(400).json({
                success: false,
                message: "Category must contain 2–60 characters.",
            });
        }

        if (image !== undefined && !isValidImageUrl(image)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid HTTP or HTTPS image URL.",
            });
        }

        const service = await Service.create({
            name: name.trim(),
            description: description.trim(),
            category: category.trim(),
            image: image?.trim() || "",
        });

        return res.status(201).json({
            success: true,
            message: "Service created successfully",
            service,
        });
    } catch (error) {
        if (isDuplicateServiceError(error)) {
            return res.status(409).json({
                success: false,
                message: "A service with this name already exists.",
            });
        }

        console.error("Create service error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to create service",
        });
    }
};

// PUT update an existing service
const updateService = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            !hasOnlyAllowedFields(req.body, UPDATE_FIELDS) ||
            Object.keys(req.body).length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or empty service update request.",
            });
        }

        const { name, description, category, image } = req.body;
        const updates = {};

        if (name !== undefined) {
            if (!validateText(name, 2, 100)) {
                return res.status(400).json({
                    success: false,
                    message: "Service name must contain 2–100 characters.",
                });
            }

            updates.name = name.trim();
        }

        if (description !== undefined) {
            if (!validateText(description, 10, 2000)) {
                return res.status(400).json({
                    success: false,
                    message: "Description must contain 10–2000 characters.",
                });
            }

            updates.description = description.trim();
        }

        if (category !== undefined) {
            if (!validateText(category, 2, 60)) {
                return res.status(400).json({
                    success: false,
                    message: "Category must contain 2–60 characters.",
                });
            }

            updates.category = category.trim();
        }

        if (image !== undefined) {
            if (!isValidImageUrl(image)) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid HTTP or HTTPS image URL.",
                });
            }

            updates.image = image.trim();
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

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service,
        });
    } catch (error) {
        if (isDuplicateServiceError(error)) {
            return res.status(409).json({
                success: false,
                message: "A service with this name already exists.",
            });
        }

        console.error("Update service error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update service",
        });
    }
};

// DELETE a service (Soft Delete)
const deleteService = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await Service.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true, runValidators: true }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service deleted successfully",
            service,
        });
    } catch (error) {
        console.error("Delete service error:", error.message);

        return res.status(500).json({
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
