
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../src/models/adminModel");

const createSuperAdmin = async () => {
    try {
        const { MONGO_URI, SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } =
            process.env;

        // Validate environment variables
        if (
            !MONGO_URI ||
            !SUPER_ADMIN_NAME ||
            !SUPER_ADMIN_EMAIL ||
            !SUPER_ADMIN_PASSWORD
        ) {
            throw new Error(
                "Missing required environment variables for Super Admin setup."
            );
        }

        if (SUPER_ADMIN_PASSWORD.length < 12) {
            throw new Error(
                "Super Admin password must contain at least 12 characters."
            );
        }

        // Connect to MongoDB
        await mongoose.connect(MONGO_URI);

        console.log("MongoDB connected.");

        // Prevent duplicate Super Admin creation
        const existingSuperAdmin = await Admin.findOne({
            role: "super_admin",
        });

        if (existingSuperAdmin) {
            console.log("A Super Admin account already exists. Setup cancelled.");
            return;
        }

        const email = SUPER_ADMIN_EMAIL.trim().toLowerCase();

        // Prevent duplicate email accounts
        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            throw new Error(
                "This email already belongs to an admin account. Use a different email."
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(
            SUPER_ADMIN_PASSWORD,
            12
        );

        // Create initial Super Admin
        await Admin.create({
            name: SUPER_ADMIN_NAME.trim(),
            email,
            password: hashedPassword,
            role: "super_admin",
            permissions: [],
            isActive: true,
        });

        console.log("Initial Super Admin created successfully.");
        console.log("Email:", email);
        console.log("Password: Not displayed for security.");
    } catch (error) {
        console.error("Super Admin setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

createSuperAdmin();
