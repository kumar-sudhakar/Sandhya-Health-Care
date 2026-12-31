
const mongoose = require("mongoose");

const ADMIN_ROLES = [
    "super_admin",
    "admin",
    "booking_manager",
    "staff_manager",
    "service_manager",
    "accounts_manager",
    "support_executive",
];

const ADMIN_PERMISSIONS = [
    // Dashboard
    "dashboard.view",

    // Bookings
    "bookings.view",
    "bookings.approve",
    "bookings.reject",
    "bookings.update",

    // Services
    "services.view",
    "services.create",
    "services.update",
    "services.delete",

    // Staff and recruitment
    "staff.view",
    "staff.create",
    "staff.update",
    "staff.delete",

    // Accounts
    "accounts.view",
    "accounts.manage",

    // Customer support
    "support.view",
    "support.manage",

    // Admin management
    "admins.view",
    "admins.create",
    "admins.update",
    "admins.deactivate",
    "admins.permissions.manage",

    // Reports and settings
    "reports.view",
    "settings.manage",
];

const adminSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
        },

        role: {
            type: String,
            enum: ADMIN_ROLES,
            default: "admin",
        },

        permissions: {
            type: [
                {
                    type: String,
                    enum: ADMIN_PERMISSIONS,
                },
            ],
            default: [],
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        lastLoginAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;
