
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

// Admin login
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required.",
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
        const { name, email, password, role, permissions } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required.",
            });
        }

        if (password.length < 12) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 12 characters.",
            });
        }

        if (role && !ADMIN_ROLES.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin role.",
            });
        }

        const assignedPermissions = permissions ?? [];

        if (
            !Array.isArray(assignedPermissions) ||
            !assignedPermissions.every((permission) =>
                ADMIN_PERMISSIONS.includes(permission)
            ) ||
            new Set(assignedPermissions).size !== assignedPermissions.length
        ) {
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
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "A valid name is required.",
                });
            }

            admin.name = name.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string" || !email.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "A valid email is required.",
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
            if (
                !Array.isArray(permissions) ||
                !permissions.every((permission) =>
                    ADMIN_PERMISSIONS.includes(permission)
                ) ||
                new Set(permissions).size !== permissions.length
            ) {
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
        const { isActive } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin ID.",
            });
        }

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
