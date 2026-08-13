const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB();

// Core Middlewares
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/warehouses', require('./routes/warehouseRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/rbac', require('./routes/rbacRoutes'));
app.use('/api/audit', require('./routes/auditRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date(), app: 'Enterprise MERN Server' });
});

// Central Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5150;

app.listen(PORT, () => {
  console.log(`🚀 Enterprise MERN Server running on port ${PORT}`);
});
