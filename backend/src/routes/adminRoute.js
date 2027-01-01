
const express = require("express");
const router = express.Router();

const {
    adminLogin,
    getAllAdmins,
    createAdmin,
    updateAdmin,
    updateAdminStatus,
} = require("../controllers/adminController");

const adminAuth = require("../middleware/adminAuth");
const {
    adminLoginLimiter,
} = require("../middleware/rateLimiters");

// Only Super Admin can manage admin accounts
const superAdminOnly = (req, res, next) => {
    if (!req.admin || req.admin.role !== "super_admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Super Admin privileges required.",
        });
    }

    next();
};

// Public: Admin login with rate limiting
router.post("/login", adminLoginLimiter, adminLogin);

// Super Admin: View all admin accounts
router.get("/", adminAuth, superAdminOnly, getAllAdmins);

// Super Admin: Create an admin account
router.post("/", adminAuth, superAdminOnly, createAdmin);

// Super Admin: Update admin details and permissions
router.put("/:id", adminAuth, superAdminOnly, updateAdmin);

// Super Admin: Activate or deactivate an admin
router.patch("/:id/status", adminAuth, superAdminOnly, updateAdminStatus);

module.exports = router;
