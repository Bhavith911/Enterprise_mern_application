const Warehouse = require('../models/Warehouse');
const Stock = require('../models/Stock');
const { logAudit } = require('../middleware/auditLogger');

// @desc    Get all warehouses with stock metrics
// @route   GET /api/warehouses
const getWarehouses = async (req, res, next) => {
  try {
    const warehouses = await Warehouse.find().sort({ code: 1 });
    const stocks = await Stock.find().populate('productId', 'sku name brand price');

    const warehouseData = warehouses.map(wh => {
      const whStocks = stocks.filter(s => s.warehouseId.toString() === wh._id.toString());
      const totalUnits = whStocks.reduce((sum, s) => sum + s.availableQuantity, 0);

      return {
        ...wh.toObject(),
        totalUnits,
        occupancyRate: Math.round((totalUnits / wh.capacity) * 100),
        stocks: whStocks
      };
    });

    res.json(warehouseData);
  } catch (error) {
    next(error);
  }
};

// @desc    Update stock quantity in warehouse
// @route   PUT /api/warehouses/stock/:stockId
const updateStock = async (req, res, next) => {
  try {
    const { availableQuantity, reservedQuantity, reorderLevel } = req.body;
    const stock = await Stock.findById(req.params.stockId);

    if (!stock) {
      return res.status(404).json({ message: 'Stock entry not found' });
    }

    if (availableQuantity !== undefined) stock.availableQuantity = Number(availableQuantity);
    if (reservedQuantity !== undefined) stock.reservedQuantity = Number(reservedQuantity);
    if (reorderLevel !== undefined) stock.reorderLevel = Number(reorderLevel);

    stock.updatedAt = new Date();
    await stock.save();

    await logAudit(req.user._id, 'MANAGE_INVENTORY', 'STOCK', stock._id, {
      availableQuantity: stock.availableQuantity,
      reservedQuantity: stock.reservedQuantity
    });

    const populated = await Stock.findById(stock._id)
      .populate('productId')
      .populate('warehouseId');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

module.exports = { getWarehouses, updateStock };
