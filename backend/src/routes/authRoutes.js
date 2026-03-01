const express = require('express');
const router = express.Router();
const { sendDonorOTP, verifyDonorOTP, registerNGO, loginNGO } = require('../controllers/authController');

// Donor OTP Routes
router.post('/donor/otp/send', sendDonorOTP);
router.post('/donor/otp/verify', verifyDonorOTP);

// NGO Traditional Auth Routes
router.post('/ngo/register', registerNGO);
router.post('/ngo/login', loginNGO);

module.exports = router;
