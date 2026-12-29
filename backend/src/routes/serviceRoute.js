const express = require("express");
const router = express.Router();

const {
    getServices,
    createService,
    updateService,
    deleteService,
} = require("../controllers/serviceController");

// GET all active services
router.get("/", getServices);

// CREATE a new service
router.post("/", createService);

// UPDATE a service
router.put("/:id", updateService);

// SOFT DELETE a service
router.delete("/:id", deleteService);

module.exports = router;