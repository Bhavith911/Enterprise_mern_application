const express = require('express');
const router = express.Router();
const { getRoles, getPermissions, getUsers, updateUserRole } = require('../controllers/rbacController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.get('/roles', protect, getRoles);
router.get('/permissions', protect, getPermissions);
router.get('/users', protect, checkPermission('READ_USER'), getUsers);
router.put('/users/:userId/role', protect, checkPermission('UPDATE_USER'), updateUserRole);

module.exports = router;
