import React, { useState, useEffect } from 'react';
import { Plus, Package, Tag, Layers, ShieldAlert } from 'lucide-react';
import { Header } from '../components/Header';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { ConceptBanner } from '../components/ConceptBanner';
import { useAuth } from '../context/AuthContext';

export const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New product form
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [error, setError] = useState('');

  const { hasPermission, token } = useAuth();
  const canManageInventory = hasPermission('MANAGE_INVENTORY');

  const fetchProducts = () => {
    setLoading(true);
    let url = '/api/products';
    if (selectedCategory) url += `?category=${selectedCategory}`;

    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetch('/api/products/categories', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setCategories(data));
  }, [token]);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, token]);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          sku,
          name,
          categoryId,
          brand,
          price: Number(price),
          costPrice: Number(costPrice)
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create product');

      setIsModalOpen(false);
      setSku('');
      setName('');
      setPrice('');
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const productConcept = {
    topic: 'Mongoose .populate() References & RBAC Permission Guards',
    summary: 'Linking Product -> Category via ObjectId references and restricting creation routes with RBAC middleware.',
    description: 'In Mongoose, ObjectIds store references to other documents. Using .populate("categoryId"), Mongoose automatically replaces the ObjectId with the full Category document during execution.',
    mongooseSchema: `// Mongoose Schema with Reference
const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  price: Number
});`,
    expressController: `// Express Controller with Populate & RBAC check
router.post('/', protect, checkPermission('MANAGE_INVENTORY'), async (req, res) => {
  const product = await Product.create(req.body);
  const populated = await Product.findById(product._id).populate('categoryId');
  res.status(201).json(populated);
});`,
    reactHook: `// React Client RBAC Guard
const { hasPermission } = useAuth();
const canManageInventory = hasPermission('MANAGE_INVENTORY');

{canManageInventory && (
  <button onClick={() => setIsModalOpen(true)}>Add Product</button>
)}`,
    keyTakeaways: [
      'Populate creates a joined data structure on the fly without changing MongoDB document layout.',
      'Server-side middleware checkPermission("MANAGE_INVENTORY") protects against unauthorized REST API calls.',
      'Client-side permission checks hide or display actionable UI triggers accordingly.'
    ]
  };

  const columns = [
    { header: 'SKU', accessor: 'sku', render: (row) => <code style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{row.sku}</code> },
    { header: 'Product Name', accessor: 'name', render: (row) => <div><div style={{ fontWeight: 600, color: 'white' }}>{row.name}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Brand: {row.brand}</div></div> },
    { header: 'Category', accessor: 'categoryId', render: (row) => <span className="badge badge-indigo">{row.categoryId?.name || 'General'}</span> },
    { header: 'Price (INR)', accessor: 'price', render: (row) => <span style={{ fontWeight: 700, color: 'var(--accent-emerald)' }}>₹{row.price.toLocaleString()}</span> },
    { header: 'Cost Price', accessor: 'costPrice', render: (row) => <span style={{ color: 'var(--text-secondary)' }}>₹{(row.costPrice || 0).toLocaleString()}</span> },
    { header: 'Tax Rate', accessor: 'taxRate', render: (row) => <span>{row.taxRate}% GST</span> },
    { header: 'Available Stock', accessor: 'totalStock', render: (row) => <span className={`badge ${row.totalStock > 20 ? 'badge-emerald' : 'badge-rose'}`}>{row.totalStock} units</span> }
  ];

  return (
    <div>
      <Header currentConcept={productConcept} />

      <div className="page-container">
        <ConceptBanner concept={productConcept} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <select
              className="input-field"
              style={{ width: '220px' }}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {canManageInventory ? (
            <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} /> Add Product (MANAGE_INVENTORY)
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-amber)', fontSize: '0.8rem' }}>
              <ShieldAlert size={16} />
              Role missing 'MANAGE_INVENTORY' permission to add products
            </div>
          )}
        </div>

        <div className="glass-card">
          <DataTable columns={columns} data={products} searchPlaceholder="Search products by SKU, name, or brand..." />
        </div>

        {/* Modal Form for Creating Product */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Enterprise Product">
          {error && <div style={{ color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}

          <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>SKU Code</label>
                <input type="text" className="input-field" placeholder="LAP-003" value={sku} onChange={(e) => setSku(e.target.value)} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Brand</label>
                <input type="text" className="input-field" placeholder="Dell / Apple" value={brand} onChange={(e) => setBrand(e.target.value)} required />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Product Name</label>
              <input type="text" className="input-field" placeholder="XPS 15 Laptop" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Category</label>
              <select className="input-field" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                <option value="">Select Category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Selling Price (INR)</label>
                <input type="number" className="input-field" placeholder="150000" value={price} onChange={(e) => setPrice(e.target.value)} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Cost Price (INR)</label>
                <input type="number" className="input-field" placeholder="120000" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Save Product & Trigger Mongoose Hook
            </button>
          </form>
        </Modal>

      </div>
    </div>
  );
};
