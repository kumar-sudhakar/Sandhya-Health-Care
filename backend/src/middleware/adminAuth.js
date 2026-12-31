
const jwt = require("jsonwebtoken");
const Admin = require("../models/adminModel");

const adminAuth = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Authentication token required.",
        });
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token.",
        });
    }

    if (!decoded.id) {
        return res.status(401).json({
            success: false,
            message: "Invalid authentication token.",
        });
    }

    try {
        // Always fetch the latest account and permissions from MongoDB.
        const admin = await Admin.findById(decoded.id).select(
            "_id name email role permissions isActive"
        );

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Admin account not found.",
            });
        }

        if (!admin.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your admin account has been deactivated.",
            });
        }

        // Attach the verified account to the request.
        req.adminId = admin._id.toString();
        req.admin = admin;

        next();
    } catch (error) {
        console.error("Admin authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify admin account.",
        });
    }
};

// Middleware factory for checking granular permissions.
// Super Admin automatically has access to every permission.
adminAuth.requirePermission = (...requiredPermissions) => {
    return (req, res, next) => {
        if (!req.admin) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }

        if (req.admin.role === "super_admin") {
            return next();
        }

        const adminPermissions = req.admin.permissions || [];

        const hasAllPermissions = requiredPermissions.every(
            (permission) => adminPermissions.includes(permission)
        );

        if (!hasAllPermissions) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not have the required permissions.",
            });
        }

        next();
    };
};

module.exports = adminAuth;
