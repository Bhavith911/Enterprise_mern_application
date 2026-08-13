import React, { useState, useEffect } from 'react';
import { Plus, Users, MapPin, Mail, Phone, Building } from 'lucide-react';
import { Header } from '../components/Header';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ConceptBanner } from '../components/ConceptBanner';
import { useAuth } from '../context/AuthContext';

export const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState('BUSINESS');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [error, setError] = useState('');

  const { token } = useAuth();

  const fetchCustomers = () => {
    fetch('/api/customers', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setCustomers(data));
  };

  useEffect(() => {
    fetchCustomers();
  }, [token]);

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          type,
          address: { city, state, country: 'India', pincode }
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add customer');

      setIsModalOpen(false);
      setName('');
      setEmail('');
      fetchCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const customerConcept = {
    topic: 'Nested Subdocument Schemas & Customer Lifetime Value Analytics',
    summary: 'Structuring subdocument fields (Address) inside Customer documents and aggregating lifetime spending.',
    description: 'MongoDB schemas easily support nested object subdocuments (like shipping and billing addresses). This eliminates the need for foreign table joins required in traditional SQL databases while maintaining clean JSON representations.',
    mongooseSchema: `// Mongoose Customer Schema with Embedded Address Object
const customerSchema = new mongoose.Schema({
  customerNumber: { type: String, required: true, unique: true },
  name: String,
  email: String,
  address: {
    city: String,
    state: String,
    country: { type: String, default: 'India' },
    pincode: String
  }
});`,
    expressController: `// Compute total order count and spend per customer
const customers = await Customer.find();
const orders = await Order.find();

const result = customers.map(c => {
  const cOrders = orders.filter(o => o.customerId.toString() === c._id.toString());
  return {
    ...c.toObject(),
    orderCount: cOrders.length,
    totalSpent: cOrders.reduce((sum, o) => sum + o.grandTotal, 0)
  };
});`,
    reactHook: `// Rendering Nested Address Properties Safely
<td>{customer.address ? \`\${customer.address.city}, \${customer.address.state}\` : 'N/A'}</td>`,
    keyTakeaways: [
      'Subdocuments allow grouping related data properties naturally inside a single MongoDB document.',
      'Always use optional chaining on nested properties in React components to avoid null pointer crashes.',
      'Customer lifetime spend metrics give business managers instant visibility into top clients.'
    ]
  };

  const columns = [
    { header: 'Customer #', accessor: 'customerNumber', render: (row) => <code style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{row.customerNumber}</code> },
    { header: 'Client Name', accessor: 'name', render: (row) => <div><div style={{ fontWeight: 600, color: 'white' }}>{row.name}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{row.email}</div></div> },
    { header: 'Phone', accessor: 'phone', render: (row) => <span style={{ fontSize: '0.85rem' }}>{row.phone}</span> },
    { header: 'Type', accessor: 'type', render: (row) => <span className={`badge ${row.type === 'BUSINESS' ? 'badge-indigo' : 'badge-emerald'}`}>{row.type}</span> },
    { header: 'Location', accessor: 'address', render: (row) => <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}><MapPin size={12} style={{ display: 'inline', marginRight: '4px' }} />{row.address ? `${row.address.city}, ${row.address.state}` : 'N/A'}</span> },
    { header: 'Orders Placed', accessor: 'orderCount', render: (row) => <span className="badge badge-amber">{row.orderCount || 0} orders</span> },
    { header: 'Lifetime Spent', accessor: 'totalSpent', render: (row) => <span style={{ fontWeight: 700, color: 'var(--accent-emerald)' }}>₹{(row.totalSpent || 0).toLocaleString()}</span> }
  ];

  return (
    <div>
      <Header currentConcept={customerConcept} />

      <div className="page-container">
        <ConceptBanner concept={customerConcept} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white' }}>Enterprise Customer Directory</h2>
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} /> Register New Customer
          </button>
        </div>

        <div className="glass-card">
          <DataTable columns={columns} data={customers} searchPlaceholder="Search customer by name, email, or city..." />
        </div>

        {/* Modal for Registering Customer */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register Customer Account">
          {error && <div style={{ color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}

          <form onSubmit={handleCreateCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Customer / Company Name</label>
              <input type="text" className="input-field" placeholder="Acme Technologies" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Email</label>
                <input type="email" className="input-field" placeholder="contact@acme.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Phone</label>
                <input type="text" className="input-field" placeholder="+91-9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>City</label>
                <input type="text" className="input-field" placeholder="Bangalore" value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>State</label>
                <input type="text" className="input-field" placeholder="Karnataka" value={state} onChange={(e) => setState(e.target.value)} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Pincode</label>
                <input type="text" className="input-field" placeholder="560001" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              Save Customer & Subdocument Address
            </button>
          </form>
        </Modal>

      </div>
    </div>
  );
};
