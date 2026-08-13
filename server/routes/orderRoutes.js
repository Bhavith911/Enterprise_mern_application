const express = require('express');
const router = express.Router();
const { getOrders, getOrderById, createOrder, updateOrderStatus } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.get('/', protect, checkPermission('READ_ORDER'), getOrders);
router.get('/:id', protect, checkPermission('READ_ORDER'), getOrderById);
router.post('/', protect, checkPermission('CREATE_ORDER'), createOrder);
router.put('/:id/status', protect, checkPermission('UPDATE_ORDER'), updateOrderStatus);

module.exports = router;
