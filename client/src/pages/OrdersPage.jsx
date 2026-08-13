import React, { useState, useEffect } from 'react';
import { Plus, ShoppingCart, ShieldAlert, CreditCard, FileText, CheckCircle2 } from 'lucide-react';
import { Header } from '../components/Header';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ConceptBanner } from '../components/ConceptBanner';
import { useAuth } from '../context/AuthContext';

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Order Form state
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState(500);
  const [error, setError] = useState('');

  const { hasPermission, token } = useAuth();
  const canCreateOrder = hasPermission('CREATE_ORDER');

  const fetchOrders = () => {
    fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
    fetch('/api/customers', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setCustomers(data));

    fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setProducts(data));
  }, [token]);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedCustomerId || !selectedProductId) {
      setError('Please select both a customer and a product');
      return;
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          customerId: selectedCustomerId,
          items: [{ productId: selectedProductId, quantity: Number(quantity) }],
          discount: Number(discount),
          shipping: Number(shipping)
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to place order');

      setIsModalOpen(false);
      fetchOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  const selectedProd = products.find(p => p._id === selectedProductId);
  const calculatedSubtotal = selectedProd ? selectedProd.price * quantity : 0;
  const calculatedTax = Math.round(calculatedSubtotal * 0.18);
  const calculatedGrandTotal = Math.max(0, calculatedSubtotal + calculatedTax + Number(shipping) - Number(discount));

  const orderConcept = {
    topic: 'Multi-Document Database Operations & Automated Invoice/Payment Workflow',
    summary: 'Executing atomic multi-collection operations: Order Creation -> Stock Deduction -> Invoice Generation -> Payment Record -> Audit Logging.',
    description: 'Order processing in enterprise MERN applications requires modifying multiple MongoDB collections in sequence. When an order is saved, the controller calculates item totals, updates stock quantities in the Stock collection, generates an Invoice, creates a Payment record, and logs an AuditLog entry.',
    mongooseSchema: `// Mongoose Order Schema with nested Item Array
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: Number,
    unitPrice: Number,
    total: Number
  }],
  grandTotal: Number,
  status: { type: String, enum: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] }
});`,
    expressController: `// Controller logic combining models
const order = await Order.create({ orderNumber, customerId, items, subtotal, tax, grandTotal });
const invoice = await Invoice.create({ invoiceNumber, orderId: order._id, amount: grandTotal });
const payment = await Payment.create({ transactionId, orderId: order._id, amount: grandTotal });
await Stock.updateOne({ productId }, { $inc: { availableQuantity: -qty, reservedQuantity: qty } });
await logAudit(user._id, 'CREATE_ORDER', 'ORDER', order._id);`,
    reactHook: `// Dynamic Calculator Hook on Client
const subtotal = selectedProduct ? selectedProduct.price * quantity : 0;
const tax = Math.round(subtotal * 0.18);
const grandTotal = subtotal + tax + shipping - discount;`,
    keyTakeaways: [
      'Maintain transactional consistency by validating inventory levels before saving orders.',
      'Auto-generate related documents (Invoice, Payment, AuditLog) in the same request flow.',
      'Use Mongoose populated paths items.productId to render joined order details in the UI.'
    ]
  };

  const columns = [
    { header: 'Order #', accessor: 'orderNumber', render: (row) => <code style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{row.orderNumber}</code> },
    { header: 'Customer', accessor: 'customerId', render: (row) => <div><div style={{ fontWeight: 600, color: 'white' }}>{row.customerId?.name || 'N/A'}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{row.customerId?.email}</div></div> },
    { header: 'Items Purchased', accessor: 'items', render: (row) => <div>{row.items?.map((it, idx) => (<div key={idx} style={{ fontSize: '0.85rem' }}>{it.quantity}x {it.productId?.name || 'Product'}</div>))}</div> },
    { header: 'Grand Total', accessor: 'grandTotal', render: (row) => <span style={{ fontWeight: 700, color: 'var(--accent-emerald)', fontSize: '0.95rem' }}>₹{row.grandTotal?.toLocaleString()}</span> },
    { header: 'Order Status', accessor: 'status', render: (row) => <span className="badge badge-indigo">{row.status}</span> },
    { header: 'Payment Status', accessor: 'paymentStatus', render: (row) => <span className="badge badge-emerald"><CheckCircle2 size={12} /> {row.paymentStatus}</span> },
    { header: 'Date', accessor: 'createdAt', render: (row) => <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(row.createdAt).toLocaleDateString()}</span> }
  ];

  return (
    <div>
      <Header currentConcept={orderConcept} />

      <div className="page-container">
        <ConceptBanner concept={orderConcept} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white' }}>Sales Orders Directory</h2>

          {canCreateOrder ? (
            <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} /> Place New Order (CREATE_ORDER)
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-amber)', fontSize: '0.8rem' }}>
              <ShieldAlert size={16} />
              Role missing 'CREATE_ORDER' permission to place orders
            </div>
          )}
        </div>

        <div className="glass-card">
          <DataTable columns={columns} data={orders} searchPlaceholder="Search orders by number, customer, or product..." />
        </div>

        {/* Modal for Order Checkout */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Checkout & Create Order">
          {error && <div style={{ color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}

          <form onSubmit={handleCreateOrder} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Select Customer</label>
              <select className="input-field" value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)} required>
                <option value="">-- Choose Customer --</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name} ({c.customerNumber})</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Select Product</label>
                <select className="input-field" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} required>
                  <option value="">-- Choose Product --</option>
                  {products.map(p => <option key={p._id} value={p._id}>{p.name} (₹{p.price.toLocaleString()})</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Quantity</label>
                <input type="number" className="input-field" min="1" max="50" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} required />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Discount (INR)</label>
                <input type="number" className="input-field" value={discount} onChange={(e) => setDiscount(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Shipping Charge</label>
                <input type="number" className="input-field" value={shipping} onChange={(e) => setShipping(e.target.value)} />
              </div>
            </div>

            {/* Calculated Order Summary Box */}
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal:</span>
                <span style={{ color: 'white', fontWeight: 600 }}>₹{calculatedSubtotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>GST Tax (18%):</span>
                <span style={{ color: 'white', fontWeight: 600 }}>₹{calculatedTax.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '1rem', fontWeight: 800 }}>
                <span style={{ color: 'var(--accent-cyan)' }}>Grand Total:</span>
                <span style={{ color: 'var(--accent-emerald)' }}>₹{calculatedGrandTotal.toLocaleString()}</span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              <CreditCard size={16} /> Confirm Order & Auto-Generate Invoice/Payment
            </button>
          </form>
        </Modal>

      </div>
    </div>
  );
};
