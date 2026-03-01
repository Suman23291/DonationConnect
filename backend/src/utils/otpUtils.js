const jwt = require('jsonwebtoken');

// A simple in-memory store for OTPs for demo purposes
// In production, use Redis.
const otpStore = new Map();

// Generate a random 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTP = async (phoneOrEmail) => {
    const otp = generateOTP();
    // Simulate sending OTP (e.g. via Twilio or Email service)
    console.log(`[SIMULATION] OTP for ${phoneOrEmail} is ${otp}`);

    otpStore.set(phoneOrEmail, {
        otp,
        expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes
    });

    return true;
};

const verifyOTP = (phoneOrEmail, otp) => {
    const record = otpStore.get(phoneOrEmail);
    if (!record) return false;

    if (Date.now() > record.expiresAt) {
        otpStore.delete(phoneOrEmail);
        return false;
    }

    if (record.otp === otp) {
        otpStore.delete(phoneOrEmail); // one-time use
        return true;
    }

    return false;
};

const generateToken = (userId, role) => {
    return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
};

module.exports = { sendOTP, verifyOTP, generateToken };
