const express = require('express');
const router = express.Router();
const { getWarehouses, updateStock } = require('../controllers/warehouseController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.get('/', protect, getWarehouses);
router.put('/stock/:stockId', protect, checkPermission('MANAGE_INVENTORY'), updateStock);

module.exports = router;
