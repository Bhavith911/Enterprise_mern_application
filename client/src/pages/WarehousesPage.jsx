import React, { useState, useEffect } from 'react';
import { Warehouse, Layers, Edit3, ShieldAlert } from 'lucide-react';
import { Header } from '../components/Header';
import { Modal } from '../components/Modal';
import { ConceptBanner } from '../components/ConceptBanner';
import { useAuth } from '../context/AuthContext';

export const WarehousesPage = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingStock, setEditingStock] = useState(null);

  const [availableQuantity, setAvailableQuantity] = useState('');
  const [reservedQuantity, setReservedQuantity] = useState('');
  const [reorderLevel, setReorderLevel] = useState('');
  const [error, setError] = useState('');

  const { hasPermission, token } = useAuth();
  const canManageInventory = hasPermission('MANAGE_INVENTORY');

  const fetchWarehouses = () => {
    fetch('/api/warehouses', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        setWarehouses(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchWarehouses();
  }, [token]);

  const handleEditStockOpen = (stock) => {
    setEditingStock(stock);
    setAvailableQuantity(stock.availableQuantity);
    setReservedQuantity(stock.reservedQuantity);
    setReorderLevel(stock.reorderLevel);
  };

  const handleStockUpdate = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch(`/api/warehouses/stock/${editingStock._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          availableQuantity: Number(availableQuantity),
          reservedQuantity: Number(reservedQuantity),
          reorderLevel: Number(reorderLevel)
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update stock');

      setEditingStock(null);
      fetchWarehouses();
    } catch (err) {
      setError(err.message);
    }
  };

  const warehouseConcept = {
    topic: 'Relational Cross-Referencing & Capacity Utilization Metrics',
    summary: 'Linking Stocks -> Products & Warehouses, calculating warehouse occupancy dynamically.',
    description: 'The Stock document holds reference IDs for both Product and Warehouse. This many-to-many relationship enables tracking stock balances individually across regional fulfillment centers.',
    mongooseSchema: `// Mongoose Stock Schema linking Product and Warehouse
const stockSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  availableQuantity: { type: Number, default: 0 },
  reservedQuantity: { type: Number, default: 0 },
  reorderLevel: { type: Number, default: 10 }
});`,
    expressController: `// Express Controller for Stock Updates with Permission Guard
router.put('/stock/:stockId', protect, checkPermission('MANAGE_INVENTORY'), async (req, res) => {
  const stock = await Stock.findById(req.params.stockId);
  stock.availableQuantity = req.body.availableQuantity;
  await stock.save();
  await logAudit(req.user._id, 'MANAGE_INVENTORY', 'STOCK', stock._id);
});`,
    reactHook: `// Occupancy Rate Calculation on Client
const totalUnits = stocks.reduce((sum, s) => sum + s.availableQuantity, 0);
const occupancyRate = Math.round((totalUnits / capacity) * 100);`,
    keyTakeaways: [
      'Separating stock quantities into a distinct collection avoids document size growth limits on Product or Warehouse.',
      'Updating stock triggers automated audit logging to trace inventory discrepancies.',
      'Reorder alert levels ensure warehouse managers restock items before depleting inventory.'
    ]
  };

  return (
    <div>
      <Header currentConcept={warehouseConcept} />

      <div className="page-container">
        <ConceptBanner concept={warehouseConcept} />

        <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white' }}>Warehouse Stock & Regional Centers</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Capacity utilization & stock allocation across regional hubs.</p>
          </div>

          {!canManageInventory && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-amber)', fontSize: '0.8rem' }}>
              <ShieldAlert size={16} />
              Role missing 'MANAGE_INVENTORY' permission to edit stock levels
            </div>
          )}
        </div>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading warehouses...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {warehouses.map((wh) => (
              <div key={wh._id} className="glass-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ padding: '0.65rem', borderRadius: 'var(--radius-md)', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
                      <Warehouse size={22} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>{wh.name}</h3>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Code: <code style={{ color: 'var(--accent-cyan)' }}>{wh.code}</code> | Location: {wh.city}, {wh.state}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Occupancy: <strong style={{ color: 'white' }}>{wh.totalUnits} / {wh.capacity} units ({wh.occupancyRate}%)</strong>
                    </div>
                    <div style={{ width: '160px', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', marginTop: '0.35rem', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${wh.occupancyRate}%`, background: 'var(--accent-cyan)', borderRadius: '3px' }} />
                    </div>
                  </div>
                </div>

                {/* Stock Items Table */}
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Product SKU</th>
                        <th>Product Name</th>
                        <th>Available Stock</th>
                        <th>Reserved Stock</th>
                        <th>Reorder Level</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {wh.stocks?.map((st) => (
                        <tr key={st._id}>
                          <td><code style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{st.productId?.sku}</code></td>
                          <td style={{ fontWeight: 600, color: 'white' }}>{st.productId?.name}</td>
                          <td>
                            <span className={`badge ${st.availableQuantity > st.reorderLevel ? 'badge-emerald' : 'badge-rose'}`}>
                              {st.availableQuantity} units
                            </span>
                          </td>
                          <td><span className="badge badge-amber">{st.reservedQuantity} units</span></td>
                          <td><span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{st.reorderLevel} units</span></td>
                          <td>
                            {canManageInventory ? (
                              <button 
                                className="btn btn-secondary"
                                style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                                onClick={() => handleEditStockOpen(st)}
                              >
                                <Edit3 size={13} /> Edit Quantity
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Read Only</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal for Editing Stock Quantity */}
        <Modal isOpen={!!editingStock} onClose={() => setEditingStock(null)} title={`Edit Warehouse Stock Quantity: ${editingStock?.productId?.name}`}>
          {error && <div style={{ color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}

          <form onSubmit={handleStockUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Available Units in Stock</label>
              <input type="number" className="input-field" value={availableQuantity} onChange={(e) => setAvailableQuantity(e.target.value)} required />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Reserved Units (In Orders)</label>
              <input type="number" className="input-field" value={reservedQuantity} onChange={(e) => setReservedQuantity(e.target.value)} required />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Minimum Reorder Level Alert Threshold</label>
              <input type="number" className="input-field" value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} required />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              Update Stock Quantity & Log Audit Action
            </button>
          </form>
        </Modal>

      </div>
    </div>
  );
};
