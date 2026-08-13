const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  trackingNumber: { type: String, required: true, unique: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  carrier: { type: String, required: true },
  status: { type: String, enum: ['PROCESSING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'], default: 'PROCESSING' },
  estimatedDelivery: { type: Date },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Shipment', shipmentSchema);
