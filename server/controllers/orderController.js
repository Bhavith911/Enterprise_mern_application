const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const Stock = require('../models/Stock');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const { logAudit } = require('../middleware/auditLogger');

// @desc    Get all orders with customer & product details
// @route   GET /api/orders
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('customerId', 'customerNumber name email phone type address')
      .populate('items.productId', 'sku name price brand')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order details by ID
// @route   GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customerId')
      .populate('items.productId');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const invoice = await Invoice.findOne({ orderId: order._id });
    const payment = await Payment.findOne({ orderId: order._id });

    res.json({
      ...order.toObject(),
      invoice,
      payment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new order & process inventory & auto-generate invoice & payment
// @route   POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const { customerId, items, discount = 0, shipping = 500 } = req.body;

    if (!customerId || !items || items.length === 0) {
      return res.status(400).json({ message: 'Customer and items are required' });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Process line items & check prices
    let subtotal = 0;
    const processedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product ID ${item.productId} not found` });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      processedItems.push({
        productId: product._id,
        quantity: item.quantity,
        unitPrice: product.price,
        total: itemTotal
      });

      // Deduct stock from the primary stock record
      const stock = await Stock.findOne({ productId: product._id });
      if (stock) {
        stock.availableQuantity = Math.max(0, stock.availableQuantity - item.quantity);
        stock.reservedQuantity += item.quantity;
        stock.updatedAt = new Date();
        await stock.save();
      }
    }

    const tax = Math.round(subtotal * 0.18);
    const grandTotal = subtotal + tax + Number(shipping) - Number(discount);
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;

    const order = await Order.create({
      orderNumber,
      customerId: customer._id,
      items: processedItems,
      subtotal,
      tax,
      discount: Number(discount),
      shipping: Number(shipping),
      grandTotal,
      status: 'CONFIRMED',
      paymentStatus: 'PAID'
    });

    // Auto-create Invoice
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
    const invoice = await Invoice.create({
      invoiceNumber,
      orderId: order._id,
      customerId: customer._id,
      amount: grandTotal,
      status: 'PAID',
      invoiceDate: new Date()
    });

    // Auto-create Payment
    const transactionId = `TXN-${Date.now().toString().slice(-6)}`;
    const payment = await Payment.create({
      transactionId,
      orderId: order._id,
      customerId: customer._id,
      amount: grandTotal,
      currency: 'INR',
      method: 'CREDIT_CARD',
      status: 'SUCCESS'
    });

    // Log Audit Action
    await logAudit(req.user._id, 'CREATE_ORDER', 'ORDER', order._id, {
      orderNumber,
      grandTotal,
      customer: customer.name
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('customerId')
      .populate('items.productId');

    res.status(201).json({
      order: populatedOrder,
      invoice,
      payment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    await order.save();

    await logAudit(req.user._id, 'UPDATE_ORDER', 'ORDER', order._id, { status });

    res.json(order);
  } catch (error) {
    next(error);
  }
};

module.exports = { getOrders, getOrderById, createOrder, updateOrderStatus };
