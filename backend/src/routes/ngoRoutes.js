const express = require('express');
const router = express.Router();
const { getNGOs, getNGOById, updateNGOProfile, getNGOMe } = require('../controllers/ngoController');
const { requireAuth, requireRole } = require('../middlewares/authMiddleware');

router.get('/', getNGOs);
router.get('/me', requireAuth, requireRole('NGO'), getNGOMe);
router.get('/:id', getNGOById);
router.put('/me/profile', requireAuth, requireRole('NGO'), updateNGOProfile);

module.exports = router;
