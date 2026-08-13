const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  customerNumber: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  type: { type: String, enum: ['BUSINESS', 'INDIVIDUAL'], default: 'BUSINESS' },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  address: {
    city: { type: String },
    state: { type: String },
    country: { type: String, default: 'India' },
    pincode: { type: String }
  },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
