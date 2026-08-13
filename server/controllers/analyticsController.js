const Order = require('../models/Order');
const Stock = require('../models/Stock');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const AuditLog = require('../models/AuditLog');

// @desc    Get dashboard metrics & aggregation pipelines summary
// @route   GET /api/analytics/dashboard
const getDashboardMetrics = async (req, res, next) => {
  try {
    // 1. Total Revenue, Total Orders & Avg Order Value via MongoDB Aggregation Pipeline
    const salesStats = await Order.aggregate([
      {
        $match: { status: { $ne: 'CANCELLED' } }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$grandTotal' },
          totalTax: { $sum: '$tax' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$grandTotal' }
        }
      }
    ]);

    const revenueMetrics = salesStats[0] || {
      totalRevenue: 0,
      totalTax: 0,
      totalOrders: 0,
      avgOrderValue: 0
    };

    // 2. Count totals
    const customerCount = await Customer.countDocuments({ status: 'ACTIVE' });
    const productCount = await Product.countDocuments({ status: 'ACTIVE' });

    // 3. Low stock warning items via Mongoose lookup or filter
    const lowStockItems = await Stock.find()
      .populate('productId', 'sku name brand price')
      .populate('warehouseId', 'code name city');

    const criticalStock = lowStockItems.filter(s => s.availableQuantity <= s.reorderLevel);

    // 4. Sales breakdown by Product Category using Aggregation Pipeline
    const categorySales = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.categoryId',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category.name',
          totalRevenue: { $sum: '$items.total' },
          itemsSold: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    // 5. Recent audit logs
    const recentAuditLogs = await AuditLog.find()
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .limit(6);

    res.json({
      summary: {
        totalRevenue: revenueMetrics.totalRevenue,
        totalOrders: revenueMetrics.totalOrders,
        avgOrderValue: Math.round(revenueMetrics.avgOrderValue),
        activeCustomers: customerCount,
        activeProducts: productCount,
        lowStockAlerts: criticalStock.length
      },
      categorySales,
      criticalStock,
      recentAuditLogs
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardMetrics };
