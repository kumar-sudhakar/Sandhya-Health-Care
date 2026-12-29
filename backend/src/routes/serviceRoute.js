
const express = require("express");

const router = express.Router();

const {
    getServices,
    createService,
    updateService,
} = require("../controllers/serviceController");

// GET all active services
router.get("/", getServices);

// POST create a new service
router.post("/", createService);

// PUT update an existing service
router.put("/:id", updateService);

module.exports = router;
