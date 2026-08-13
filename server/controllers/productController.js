const Product = require('../models/Product');
const Category = require('../models/Category');
const Stock = require('../models/Stock');
const { logAudit } = require('../middleware/auditLogger');

// @desc    Get all products with populated categories and stock totals
// @route   GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const { category, search } = req.query;

    let query = {};
    if (category) {
      query.categoryId = category;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    const products = await Product.find(query)
      .populate('categoryId', 'name description')
      .sort({ createdAt: -1 });

    // Attach stock information for each product
    const productIds = products.map(p => p._id);
    const stocks = await Stock.find({ productId: { $in: productIds } })
      .populate('warehouseId', 'code name city');

    const productsWithStock = products.map(product => {
      const productStocks = stocks.filter(s => s.productId.toString() === product._id.toString());
      const totalAvailable = productStocks.reduce((sum, s) => sum + s.availableQuantity, 0);
      const totalReserved = productStocks.reduce((sum, s) => sum + s.reservedQuantity, 0);

      return {
        ...product.toObject(),
        totalStock: totalAvailable,
        reservedStock: totalReserved,
        stocks: productStocks
      };
    });

    res.json(productsWithStock);
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('categoryId');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const stocks = await Stock.find({ productId: product._id }).populate('warehouseId');
    res.json({ ...product.toObject(), stocks });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const { sku, name, categoryId, brand, price, costPrice, taxRate } = req.body;

    const existingSKU = await Product.findOne({ sku });
    if (existingSKU) {
      return res.status(400).json({ message: 'Product SKU already exists' });
    }

    const product = await Product.create({
      sku,
      name,
      categoryId,
      brand,
      price,
      costPrice: costPrice || price * 0.75,
      taxRate: taxRate || 18,
      status: 'ACTIVE'
    });

    await logAudit(req.user._id, 'CREATE_PRODUCT', 'PRODUCT', product._id, { sku, name });

    const populatedProduct = await Product.findById(product._id).populate('categoryId');
    res.status(201).json(populatedProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all categories
// @route   GET /api/products/categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, getProductById, createProduct, getCategories };
