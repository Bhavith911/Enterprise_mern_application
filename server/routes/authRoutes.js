const express = require('express');
const router = express.Router();
const { loginUser, getUserProfile, getSeedUsers } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.get('/seed-users', getSeedUsers);

module.exports = router;
