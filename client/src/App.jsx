import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConceptProvider } from './context/ConceptContext';

import { Sidebar } from './components/Sidebar';
import { ConceptDrawer } from './components/ConceptDrawer';

import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { ProductsPage } from './pages/ProductsPage';
import { OrdersPage } from './pages/OrdersPage';
import { CustomersPage } from './pages/CustomersPage';
import { WarehousesPage } from './pages/WarehousesPage';
import { UsersRbacPage } from './pages/UsersRbacPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { MernGuidePage } from './pages/MernGuidePage';

const ProtectedLayout = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Outlet />
      </main>
      <ConceptDrawer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ConceptProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/warehouses" element={<WarehousesPage />} />
              <Route path="/rbac" element={<UsersRbacPage />} />
              <Route path="/audit" element={<AuditLogsPage />} />
              <Route path="/guide" element={<MernGuidePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ConceptProvider>
    </AuthProvider>
  );
}
