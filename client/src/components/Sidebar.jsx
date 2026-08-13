import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Warehouse, 
  ShieldCheck, 
  History, 
  BookOpen, 
  Database 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Products', path: '/products', icon: Package },
    { name: 'Orders', path: '/orders', icon: ShoppingCart },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Warehouses', path: '/warehouses', icon: Warehouse },
    { name: 'Users & RBAC', path: '/rbac', icon: ShieldCheck },
    { name: 'Audit Logs', path: '/audit', icon: History },
    { name: 'MERN Guide', path: '/guide', icon: BookOpen }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Database size={22} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white', letterSpacing: '-0.02em' }}>Enterprise MERN</h2>
          <span style={{ fontSize: '0.725rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>v1.0 • enterprise_db</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {user && (
        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Current Active Role
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className={`badge ${user.role?.name === 'ADMIN' ? 'badge-rose' : user.role?.name === 'MANAGER' ? 'badge-amber' : 'badge-indigo'}`}>
              <ShieldCheck size={12} />
              {user.role?.name || 'USER'}
            </span>
          </div>
        </div>
      )}
    </aside>
  );
};
