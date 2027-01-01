
require("dotenv").config();

const mongoose = require("mongoose");

const fixBookingVerificationIndex = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is not configured.");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected.");

        const collection = mongoose.connection.collection("bookings");

        // Find the existing verification token index
        const indexes = await collection.indexes();

        const existingIndex = indexes.find(
            (index) => index.name === "verificationTokenHash_1"
        );

        // Drop only the old verification token index
        if (existingIndex) {
            await collection.dropIndex("verificationTokenHash_1");
            console.log("Old verification token index removed.");
        } else {
            console.log("Old verification token index not found.");
        }

        // Create the correct partial unique index
        await collection.createIndex(
            { verificationTokenHash: 1 },
            {
                name: "verificationTokenHash_1",
                unique: true,
                partialFilterExpression: {
                    verificationTokenHash: { $type: "string" },
                },
            }
        );

        console.log("Correct partial unique index created successfully.");
    } catch (error) {
        console.error("Index repair failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
};

fixBookingVerificationIndex();
