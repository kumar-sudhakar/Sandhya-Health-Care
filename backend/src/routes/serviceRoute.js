
const express = require("express");
const router = express.Router();

const {
    getServices,
    createService,
    updateService,
    deleteService,
} = require("../controllers/serviceController");

const adminAuth = require("../middleware/adminAuth");

// Public: View active services
router.get("/", getServices);

// Admin: Create a service
router.post(
    "/",
    adminAuth,
    adminAuth.requirePermission("services.create"),
    createService
);

// Admin: Update a service
router.put(
    "/:id",
    adminAuth,
    adminAuth.requirePermission("services.update"),
    updateService
);

// Admin: Delete (deactivate) a service
router.delete(
    "/:id",
    adminAuth,
    adminAuth.requirePermission("services.delete"),
    deleteService
);

module.exports = router;
