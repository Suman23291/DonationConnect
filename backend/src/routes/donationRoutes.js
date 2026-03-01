const express = require('express');
const router = express.Router();
const { createDonation, getDonorDonations, getNGODonations, addThankYouNote, getDonorBadges } = require('../controllers/donationController');
const { requireAuth, requireRole } = require('../middlewares/authMiddleware');

router.post('/', requireAuth, requireRole('DONOR'), createDonation);
router.get('/donor', requireAuth, requireRole('DONOR'), getDonorDonations);
router.get('/badges', requireAuth, requireRole('DONOR'), getDonorBadges);

router.get('/ngo', requireAuth, requireRole('NGO'), getNGODonations);
router.post('/:donation_id/thank-you', requireAuth, requireRole('NGO'), addThankYouNote);

module.exports = router;
