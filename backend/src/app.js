const serviceRoute = require("./routes/serviceRoute");

const express = require("express");
const cors = require("cors");

const app = express();


// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/services", serviceRoute);
// Test route
app.get("/", (req, res) => {
    res.send("Sandhya Health Care API is running!");
});

// Health-check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend is working successfully"
    });
});

module.exports = app;