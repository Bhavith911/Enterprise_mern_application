const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct, getCategories } = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.get('/categories', protect, getCategories);
router.get('/', protect, getProducts);
router.get('/:id', protect, getProductById);
router.post('/', protect, checkPermission('MANAGE_INVENTORY'), createProduct);

module.exports = router;
