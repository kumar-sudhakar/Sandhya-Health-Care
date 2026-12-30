const express = require("express");
const router = express.Router();

const {
    getServices,
    createService,
    updateService,
    deleteService,
} = require("../controllers/serviceController");

const adminAuth = require("../middleware/adminAuth");

// GET all active services (Public)
router.get("/", getServices);

// Admin-only routes
router.post("/", adminAuth, createService);
router.put("/:id", adminAuth, updateService);
router.delete("/:id", adminAuth, deleteService);

module.exports = router;