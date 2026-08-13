import React, { useState, useEffect } from 'react';
import { ShieldCheck, User, Lock, Edit3, ShieldAlert, Key } from 'lucide-react';
import { Header } from '../components/Header';
import { Modal } from '../components/Modal';
import { ConceptBanner } from '../components/ConceptBanner';
import { useAuth } from '../context/AuthContext';

export const UsersRbacPage = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [error, setError] = useState('');

  const { hasPermission, token } = useAuth();
  const canUpdateUser = hasPermission('UPDATE_USER');

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/rbac/users', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
      fetch('/api/rbac/roles', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
      fetch('/api/rbac/permissions', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json())
    ]).then(([uData, rData, pData]) => {
      setUsers(uData);
      setRoles(rData);
      setPermissions(pData);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleEditRoleOpen = (user) => {
    setEditingUser(user);
    setSelectedRoleId(user.roleId?._id || '');
  };

  const handleRoleUpdate = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch(`/api/rbac/users/${editingUser._id}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ roleId: selectedRoleId })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update user role');

      setEditingUser(null);
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const rbacConcept = {
    topic: 'Role-Based Access Control (RBAC) & Custom Express Permission Middleware',
    summary: 'Linking User -> Role -> Permissions and enforcing permission middleware on Express API routes.',
    description: 'RBAC decouples permission assignments from user accounts. Permissions (e.g. CREATE_ORDER, MANAGE_INVENTORY) belong to Roles (ADMIN, MANAGER, USER). When a user logs in, Express middleware checks their assigned role permissions before allowing endpoint execution.',
    mongooseSchema: `// Mongoose Role Schema storing permission ObjectIds
const roleSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String,
  permissionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Permission' }]
});`,
    expressController: `// Higher-Order Middleware enforcing permission check
const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    if (req.user.roleId.name === 'ADMIN') return next(); // Admin override
    const perms = req.user.roleId.permissionIds || [];
    const hasPerm = perms.some(p => p.name === requiredPermission);
    if (!hasPerm) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
};`,
    reactHook: `// Protecting client buttons dynamically
const { hasPermission } = useAuth();
const canUpdateUser = hasPermission('UPDATE_USER');

{canUpdateUser && <button onClick={() => editUserRole(u)}>Change Role</button>}`,
    keyTakeaways: [
      'Roles act as permission containers, simplifying administration across large teams.',
      'Server-side RBAC middleware guarantees security even if API calls bypass frontend code.',
      'JWT tokens carry populated role data to evaluate user capabilities instantly.'
    ]
  };

  return (
    <div>
      <Header currentConcept={rbacConcept} />

      <div className="page-container">
        <ConceptBanner concept={rbacConcept} />

        <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white' }}>User Management & RBAC Permissions Matrix</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Assign system roles and inspect active permission privileges.</p>
          </div>

          {!canUpdateUser && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-amber)', fontSize: '0.8rem' }}>
              <ShieldAlert size={16} />
              Role missing 'UPDATE_USER' permission to change user roles
            </div>
          )}
        </div>

        {/* Top: Users Table */}
        <div className="glass-card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} style={{ color: 'var(--primary)' }} />
            Application Users & Assigned System Roles
          </h3>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Assigned Role</th>
                  <th>Permission Count</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 600, color: 'white' }}>{u.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td>
                      <span className={`badge ${u.roleId?.name === 'ADMIN' ? 'badge-rose' : u.roleId?.name === 'MANAGER' ? 'badge-amber' : 'badge-indigo'}`}>
                        <ShieldCheck size={12} /> {u.roleId?.name || 'USER'}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-emerald">
                        {u.roleId?.permissionIds?.length || 0} active permissions
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-indigo">{u.status}</span>
                    </td>
                    <td>
                      {canUpdateUser ? (
                        <button 
                          className="btn btn-secondary" 
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                          onClick={() => handleEditRoleOpen(u)}
                        >
                          <Edit3 size={13} /> Change Role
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

        {/* Bottom: Roles & Permissions Matrix */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={18} style={{ color: 'var(--accent-cyan)' }} />
            System Roles & Permissions Matrix
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            {roles.map((role) => (
              <div key={role._id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'white' }}>{role.name}</h4>
                  <span className="badge badge-indigo">{role.permissionIds?.length} Perms</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{role.description}</p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {permissions.map((perm) => {
                    const isAssigned = role.permissionIds?.some(p => p._id === perm._id || p === perm._id);
                    return (
                      <span 
                        key={perm._id}
                        className={`badge ${isAssigned ? 'badge-emerald' : 'badge-rose'}`}
                        style={{ opacity: isAssigned ? 1 : 0.45, fontSize: '0.7rem' }}
                      >
                        {perm.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal for Editing User Role */}
        <Modal isOpen={!!editingUser} onClose={() => setEditingUser(null)} title={`Change Role for User: ${editingUser?.name}`}>
          {error && <div style={{ color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}

          <form onSubmit={handleRoleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Select Role</label>
              <select className="input-field" value={selectedRoleId} onChange={(e) => setSelectedRoleId(e.target.value)} required>
                {roles.map(r => (
                  <option key={r._id} value={r._id}>{r.name} - {r.description}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              Update Role & Update User JWT Privileges
            </button>
          </form>
        </Modal>

      </div>
    </div>
  );
};
