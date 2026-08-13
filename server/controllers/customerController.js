const Customer = require('../models/Customer');
const Order = require('../models/Order');
const { logAudit } = require('../middleware/auditLogger');

// @desc    Get all customers with total spent summary
// @route   GET /api/customers
const getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });

    // Aggregate spend per customer
    const orders = await Order.find();
    
    const customersWithOrders = customers.map(customer => {
      const customerOrders = orders.filter(o => o.customerId.toString() === customer._id.toString());
      const totalSpent = customerOrders.reduce((sum, o) => sum + o.grandTotal, 0);

      return {
        ...customer.toObject(),
        orderCount: customerOrders.length,
        totalSpent
      };
    });

    res.json(customersWithOrders);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new customer
// @route   POST /api/customers
const createCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, type, address } = req.body;

    const count = await Customer.countDocuments();
    const customerNumber = `CUS-${10001 + count}`;

    const customer = await Customer.create({
      customerNumber,
      name,
      email,
      phone,
      type: type || 'BUSINESS',
      address,
      status: 'ACTIVE'
    });

    await logAudit(req.user._id, 'CREATE_CUSTOMER', 'CUSTOMER', customer._id, { customerNumber, name });

    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
};

module.exports = { getCustomers, createCustomer };
