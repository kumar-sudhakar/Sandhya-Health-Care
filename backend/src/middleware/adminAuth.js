
const jwt = require("jsonwebtoken");
const Admin = require("../models/adminModel");

const adminAuth = async (req, res, next) => {
    // Read Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Authentication token required.",
        });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    // Verify JWT
    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token.",
        });
    }

    // Check admin role
    if (decoded.role !== "admin" || !decoded.id) {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin privileges required.",
        });
    }

    try {
        // Verify admin still exists in MongoDB
        const admin = await Admin.findById(decoded.id).select("_id role");

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin account not found or unauthorized.",
            });
        }

        // Attach verified admin ID to request
        req.adminId = admin._id.toString();

        next();
    } catch (error) {
        console.error("Admin authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify admin account.",
        });
    }
};

module.exports = adminAuth;
