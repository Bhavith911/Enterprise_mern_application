import React, { useState, useEffect } from 'react';
import { History, User, Activity, Clock } from 'lucide-react';
import { Header } from '../components/Header';
import { DataTable } from '../components/DataTable';
import { ConceptBanner } from '../components/ConceptBanner';
import { useAuth } from '../context/AuthContext';

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    fetch('/api/audit', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        setLogs(data);
        setLoading(false);
      });
  }, [token]);

  const auditConcept = {
    topic: 'Automated Audit Logging & System Event Interceptors',
    summary: 'Recording system actions, entity IDs, and user attribution into the AuditLog collection.',
    description: 'Security and enterprise compliance require maintaining an immutable history of sensitive API operations. Whenever an order is created, product added, stock modified, or user role updated, an audit interceptor appends a document to the AuditLog collection.',
    mongooseSchema: `// Mongoose AuditLog Schema
const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId },
  details: Object,
  timestamp: { type: Date, default: Date.now }
});`,
    expressController: `// Helper Logger function called from controllers
const logAudit = async (userId, action, entity, entityId, details = {}) => {
  await AuditLog.create({ userId, action, entity, entityId, details });
};`,
    reactHook: `// Polling / Fetching Audit Streams
useEffect(() => {
  fetch('/api/audit', { headers: { Authorization: \`Bearer \${token}\` } })
    .then(res => res.json())
    .then(data => setLogs(data));
}, []);`,
    keyTakeaways: [
      'Store raw entity IDs and action names to facilitate search and filtering across historical logs.',
      'Populate userId to display full user names instead of plain ObjectIds.',
      'System auditing ensures complete traceability of operational changes.'
    ]
  };

  const columns = [
    { header: 'Action', accessor: 'action', render: (row) => <span className="badge badge-indigo">{row.action}</span> },
    { header: 'Entity', accessor: 'entity', render: (row) => <code style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{row.entity}</code> },
    { header: 'User Attribution', accessor: 'userId', render: (row) => <div><div style={{ fontWeight: 600, color: 'white' }}>{row.userId?.name || 'System'}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{row.userId?.email}</div></div> },
    { header: 'Entity ID', accessor: 'entityId', render: (row) => <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{row.entityId}</span> },
    { header: 'Timestamp', accessor: 'timestamp', render: (row) => <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{new Date(row.timestamp).toLocaleString()}</span> }
  ];

  return (
    <div>
      <Header currentConcept={auditConcept} />

      <div className="page-container">
        <ConceptBanner concept={auditConcept} />

        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white' }}>System Activity & Audit Stream</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Immutable log of security and operational events recorded in enterprise_db.</p>
        </div>

        <div className="glass-card">
          <DataTable columns={columns} data={logs} searchPlaceholder="Search audit logs by action, user, or entity..." />
        </div>
      </div>
    </div>
  );
};
