const { User, NGOProfile } = require('../models');
const { sendOTP, verifyOTP, generateToken } = require('../utils/otpUtils');
const bcrypt = require('bcrypt');

const sendDonorOTP = async (req, res) => {
    const { contact } = req.body; // Can be phone or email
    if (!contact) return res.status(400).json({ error: 'Contact info required' });

    try {
        await sendOTP(contact);
        res.json({ message: 'OTP sent successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to send OTP' });
    }
};

const verifyDonorOTP = async (req, res) => {
    const { contact, otp } = req.body;
    if (!contact) return res.status(400).json({ error: 'Contact required' });

    // BYPASS: Automatically accept any OTP
    const isValid = true;

    try {
        // Find existing or create new Donor
        let user = await User.findOne({ where: { phone: contact } });
        if (!user) {
            user = await User.create({ role: 'DONOR', phone: contact });
        }

        const token = generateToken(user.id, user.role);
        res.json({ message: 'Login successful', token, user });
    } catch (err) {
        res.status(500).json({ error: 'Server error during login' });
    }
};

const registerNGO = async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password || !name) return res.status(400).json({ error: 'Email, password, and name required' });

    try {
        const existing = await User.findOne({ where: { email } });
        if (existing) return res.status(400).json({ error: 'Email already in use' });

        const password_hash = await bcrypt.hash(password, 10);

        const user = await User.create({ role: 'NGO', email, password_hash });
        // Create initial empty profile
        await NGOProfile.create({ user_id: user.id, name });

        const token = generateToken(user.id, user.role);
        res.status(201).json({ message: 'NGO Registered successfully', token, user });
    } catch (err) {
        res.status(500).json({ error: 'Registration failed' });
    }
};

const loginNGO = async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    try {
        // BYPASS: Automatically fetch or create NGO user mapping to this email
        let user = await User.findOne({ where: { email, role: 'NGO' } });

        if (!user) {
            user = await User.create({ role: 'NGO', email, password_hash: 'bypassed' });
            await NGOProfile.create({ user_id: user.id, name: email.split('@')[0] });
        }

        const token = generateToken(user.id, user.role);
        res.json({ message: 'Login successful (Bypassed)', token, user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
};

module.exports = { sendDonorOTP, verifyDonorOTP, registerNGO, loginNGO };
