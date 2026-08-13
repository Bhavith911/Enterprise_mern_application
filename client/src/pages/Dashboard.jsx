import React, { useState, useEffect } from 'react';
import { DollarSign, ShoppingBag, Package, AlertTriangle, TrendingUp, History } from 'lucide-react';
import { Header } from '../components/Header';
import { StatCard } from '../components/StatCard';
import { ConceptBanner } from '../components/ConceptBanner';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics/dashboard', {
      headers: { Authorization: `Bearer ${localStorage.getItem('mern_token')}` }
    })
      .then(res => res.json())
      .then(resData => {
        setData(resData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const dashboardConcept = {
    topic: 'MongoDB Aggregation Pipelines ($match, $group, $lookup, $unwind)',
    summary: 'Demonstrates real-time aggregation queries combining Order, Product, Category, and Stock collections.',
    description: 'MongoDB Aggregation Framework processes data records and returns computed results. In this view, we use $match to filter active orders, $unwind to flatten line items, $lookup to perform multi-collection joins, and $group to sum total revenue by category.',
    mongooseSchema: `// Mongoose Order Schema with nested item subdocuments
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: Number,
    total: Number
  }],
  grandTotal: Number
});`,
    expressController: `// Express Aggregation Controller
const categorySales = await Order.aggregate([
  { $unwind: '$items' },
  { $lookup: { from: 'products', localField: 'items.productId', foreignField: '_id', as: 'product' } },
  { $unwind: '$product' },
  { $lookup: { from: 'categories', localField: 'product.categoryId', foreignField: '_id', as: 'category' } },
  { $unwind: '$category' },
  { $group: { _id: '$category.name', totalRevenue: { $sum: '$items.total' }, itemsSold: { $sum: '$items.quantity' } } },
  { $sort: { totalRevenue: -1 } }
]);`,
    reactHook: `// React 19 Data Fetching with Authorization Header
useEffect(() => {
  fetch('/api/analytics/dashboard', {
    headers: { Authorization: \`Bearer \${token}\` }
  })
    .then(res => res.json())
    .then(data => setData(data));
}, []);`,
    keyTakeaways: [
      'Use $unwind to transform an array of subdocuments into individual documents.',
      '$lookup acts as an outer join between collections in MongoDB.',
      'Group stats like $sum, $avg, and $count are calculated directly inside MongoDB at native speed.'
    ]
  };

  return (
    <div>
      <Header currentConcept={dashboardConcept} />

      <div className="page-container">
        <ConceptBanner concept={dashboardConcept} />

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading enterprise metrics...
          </div>
        ) : (
          <>
            {/* Top Stat Cards */}
            <div className="grid-stats">
              <StatCard
                title="Total Grand Revenue"
                value={`₹${(data?.summary?.totalRevenue || 0).toLocaleString()}`}
                icon={DollarSign}
                color="var(--accent-emerald)"
                subtitle="Calculated via Aggregation"
              />
              <StatCard
                title="Total Confirmed Orders"
                value={data?.summary?.totalOrders || 0}
                icon={ShoppingBag}
                color="var(--primary)"
                subtitle={`Avg value: ₹${(data?.summary?.avgOrderValue || 0).toLocaleString()}`}
              />
              <StatCard
                title="Active Catalog Products"
                value={data?.summary?.activeProducts || 0}
                icon={Package}
                color="var(--accent-cyan)"
                subtitle={`${data?.summary?.activeCustomers} active customers`}
              />
              <StatCard
                title="Stock Alert Warnings"
                value={data?.summary?.lowStockAlerts || 0}
                icon={AlertTriangle}
                color="var(--accent-rose)"
                subtitle="Reorder threshold reached"
              />
            </div>

            {/* Middle Section: Category Revenue & Critical Stock */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
              
              {/* Category Sales Breakdown */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingUp size={18} style={{ color: 'var(--accent-emerald)' }} />
                  Revenue Breakdown by Category
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {data?.categorySales?.map((cat) => {
                    const maxRevenue = data.categorySales[0]?.totalRevenue || 1;
                    const pct = Math.round((cat.totalRevenue / maxRevenue) * 100);

                    return (
                      <div key={cat._id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                          <span style={{ fontWeight: 600, color: 'white' }}>{cat._id}</span>
                          <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>₹{cat.totalRevenue.toLocaleString()} ({cat.itemsSold} items)</span>
                        </div>
                        <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, var(--primary), var(--accent-cyan))', borderRadius: '4px', transition: 'width 0.5s ease' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Stock Reorder Warnings */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={18} style={{ color: 'var(--accent-rose)' }} />
                  Inventory Reorder Alerts
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {data?.criticalStock?.length > 0 ? (
                    data.criticalStock.map((stock) => (
                      <div key={stock._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.2)', borderRadius: 'var(--radius-md)' }}>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'white' }}>{stock.productId?.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            Location: {stock.warehouseId?.name} ({stock.warehouseId?.code})
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span className="badge badge-rose">
                            Avail: {stock.availableQuantity} / Min: {stock.reorderLevel}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>All warehouse stock levels are healthy.</p>
                  )}
                </div>
              </div>

            </div>

            {/* Bottom Section: System Audit Activity Feed */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <History size={18} style={{ color: 'var(--accent-purple)' }} />
                Recent System Audit Trail (AuditLog Collection)
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {data?.recentAuditLogs?.map((log) => (
                  <div key={log._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span className="badge badge-indigo">{log.action}</span>
                      <span style={{ fontSize: '0.85rem', color: 'white', fontWeight: 500 }}>
                        {log.userId?.name || 'System User'} performed action on <code style={{ color: 'var(--accent-cyan)' }}>{log.entity}</code>
                      </span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </>
        )}
      </div>
    </div>
  );
};
