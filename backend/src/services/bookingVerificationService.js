
const crypto = require("crypto");
const QRCode = require("qrcode");

// Generate a secure booking verification token
const generateVerificationToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

// Hash the token before storing it in MongoDB
const hashVerificationToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

// Generate QR code containing only the verification URL
const generateBookingQRCode = async (token) => {
    const frontendURL = process.env.FRONTEND_URL;

    if (!frontendURL) {
        throw new Error("FRONTEND_URL is not configured.");
    }

    const verificationURL =
        `${frontendURL.replace(/\/+$/, "")}/booking/verify/${token}`;

    const qrCodeDataURL = await QRCode.toDataURL(verificationURL, {
        errorCorrectionLevel: "H",
        margin: 2,
        width: 400,
    });

    return {
        verificationURL,
        qrCodeDataURL,
    };
};

module.exports = {
    generateVerificationToken,
    hashVerificationToken,
    generateBookingQRCode,
};
