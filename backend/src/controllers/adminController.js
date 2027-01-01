
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Admin = require("../models/adminModel");

const ADMIN_ROLES = [
    "admin",
    "booking_manager",
    "staff_manager",
    "service_manager",
    "accounts_manager",
    "support_executive",
];

const ADMIN_PERMISSIONS = [
    "dashboard.view",
    "bookings.view",
    "bookings.approve",
    "bookings.reject",
    "bookings.update",
    "services.view",
    "services.create",
    "services.update",
    "services.delete",
    "staff.view",
    "staff.create",
    "staff.update",
    "staff.delete",
    "accounts.view",
    "accounts.manage",
    "support.view",
    "support.manage",
    "admins.view",
    "admins.create",
    "admins.update",
    "admins.deactivate",
    "admins.permissions.manage",
    "reports.view",
    "settings.manage",
];

const NAME_REGEX = /^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*$/u;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidName = (name) =>
    typeof name === "string" &&
    name.trim().length >= 2 &&
    name.trim().length <= 60 &&
    NAME_REGEX.test(name.trim());

const isValidEmail = (email) =>
    typeof email === "string" &&
    email.trim().length <= 254 &&
    EMAIL_REGEX.test(email.trim());

const isValidPassword = (password) =>
    typeof password === "string" &&
    password.length >= 12 &&
    password.length <= 128;

const isValidPermissions = (permissions) =>
    Array.isArray(permissions) &&
    permissions.every(
        (permission) =>
            typeof permission === "string" &&
            ADMIN_PERMISSIONS.includes(permission)
    ) &&
    new Set(permissions).size === permissions.length;

const hasOnlyAllowedFields = (body, allowedFields) =>
    Object.keys(body).every((field) => allowedFields.includes(field));

const isDuplicateEmailError = (error) =>
    error.code === 11000 && error.keyPattern?.email;

// Admin login
const adminLogin = async (req, res) => {
    try {
        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            !hasOnlyAllowedFields(req.body, ["email", "password"])
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid login request.",
            });
        }

        const { email, password } = req.body;

        if (
            !isValidEmail(email) ||
            typeof password !== "string" ||
            !password ||
            password.length > 128
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid email and password are required.",
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        const admin = await Admin.findOne({
            email: email.trim().toLowerCase(),
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        if (!admin.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your admin account has been deactivated.",
            });
        }

        admin.lastLoginAt = new Date();
        await admin.save();

        const token = jwt.sign(
            {
                id: admin._id.toString(),
                role: admin.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful.",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                permissions: admin.permissions || [],
                isActive: admin.isActive,
                lastLoginAt: admin.lastLoginAt,
            },
        });
    } catch (error) {
        console.error("Admin login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to log in.",
        });
    }
};

// Get all admin accounts
const getAllAdmins = async (req, res) => {
    try {
        const admins = await Admin.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            admins,
        });
    } catch (error) {
        console.error("Get admins error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve admin accounts.",
        });
    }
};

// Create an admin account
const createAdmin = async (req, res) => {
    try {
        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            !hasOnlyAllowedFields(req.body, [
                "name",
                "email",
                "password",
                "role",
                "permissions",
            ])
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin creation request.",
            });
        }

        const { name, email, password, role, permissions } = req.body;

        if (!isValidName(name)) {
            return res.status(400).json({
                success: false,
                message: "Name must be 2–60 characters and contain only letters, spaces, periods, apostrophes or hyphens.",
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address.",
            });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must contain between 12 and 128 characters.",
            });
        }

        if (role !== undefined && !ADMIN_ROLES.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin role.",
            });
        }

        const assignedPermissions = permissions ?? [];

        if (!isValidPermissions(assignedPermissions)) {
            return res.status(400).json({
                success: false,
                message: "Invalid or duplicate permissions.",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingAdmin = await Admin.findOne({
            email: normalizedEmail,
        });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "An admin account with this email already exists.",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const admin = await Admin.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: role || "admin",
            permissions: assignedPermissions,
            isActive: true,
        });

        return res.status(201).json({
            success: true,
            message: "Admin account created successfully.",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                permissions: admin.permissions,
                isActive: admin.isActive,
            },
        });
    } catch (error) {
        if (isDuplicateEmailError(error)) {
            return res.status(409).json({
                success: false,
                message: "An admin account with this email already exists.",
            });
        }

        console.error("Create admin error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create admin account.",
        });
    }
};

// Update admin details, role and permissions
const updateAdmin = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin ID.",
            });
        }

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            !hasOnlyAllowedFields(req.body, [
                "name",
                "email",
                "role",
                "permissions",
            ]) ||
            Object.keys(req.body).length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or empty admin update request.",
            });
        }

        const admin = await Admin.findById(id);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found.",
            });
        }

        if (admin.role === "super_admin") {
            return res.status(403).json({
                success: false,
                message: "The Super Admin account cannot be modified here.",
            });
        }

        const { name, email, role, permissions } = req.body;

        if (name !== undefined) {
            if (!isValidName(name)) {
                return res.status(400).json({
                    success: false,
                    message: "Name must be 2–60 characters and contain only letters, spaces, periods, apostrophes or hyphens.",
                });
            }

            admin.name = name.trim();
        }

        if (email !== undefined) {
            if (!isValidEmail(email)) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid email address.",
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            const duplicateEmail = await Admin.findOne({
                email: normalizedEmail,
                _id: { $ne: admin._id },
            });

            if (duplicateEmail) {
                return res.status(409).json({
                    success: false,
                    message: "This email is already in use.",
                });
            }

            admin.email = normalizedEmail;
        }

        if (role !== undefined) {
            if (!ADMIN_ROLES.includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid admin role.",
                });
            }

            admin.role = role;
        }

        if (permissions !== undefined) {
            if (!isValidPermissions(permissions)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or duplicate permissions.",
                });
            }

            admin.permissions = permissions;
        }

        await admin.save();

        return res.status(200).json({
            success: true,
            message: "Admin account updated successfully.",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                permissions: admin.permissions,
                isActive: admin.isActive,
            },
        });
    } catch (error) {
        if (isDuplicateEmailError(error)) {
            return res.status(409).json({
                success: false,
                message: "This email is already in use.",
            });
        }

        console.error("Update admin error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update admin account.",
        });
    }
};

// Activate or deactivate an admin account
const updateAdminStatus = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin ID.",
            });
        }

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            !hasOnlyAllowedFields(req.body, ["isActive"])
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid account status request.",
            });
        }

        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "A valid account status is required.",
            });
        }

        if (id === req.adminId) {
            return res.status(403).json({
                success: false,
                message: "You cannot change your own account status.",
            });
        }

        const admin = await Admin.findById(id);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found.",
            });
        }

        if (admin.role === "super_admin") {
            return res.status(403).json({
                success: false,
                message: "The Super Admin account cannot be deactivated.",
            });
        }

        admin.isActive = isActive;
        await admin.save();

        return res.status(200).json({
            success: true,
            message: `Admin account ${isActive ? "activated" : "deactivated"} successfully.`,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                isActive: admin.isActive,
            },
        });
    } catch (error) {
        console.error("Update admin status error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update admin account status.",
        });
    }
};

module.exports = {
    adminLogin,
    getAllAdmins,
    createAdmin,
    updateAdmin,
    updateAdminStatus,
};
