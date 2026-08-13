# Enterprise MERN Application & Concept Learning Platform

Production MERN (MongoDB, Express, React 19 + Vite, Node.js) application designed around the `enterprise_db` schema. This repository serves both as an enterprise management system (Orders, Inventory, RBAC, Warehouses, Customers, Audit Logs) and as an interactive learning environment for MERN concepts.

## Features
- **Database ODM**: 13 Mongoose Schemas with deep `.populate()` relationships.
- **Aggregation Pipelines**: Live calculation of category revenue, order averages, and inventory valuation.
- **Auth & RBAC**: JWT Bearer token authentication and granular permission middleware checks (`CREATE_ORDER`, `MANAGE_INVENTORY`, `READ_USER`, `UPDATE_USER`).
- **Checkout & Inventory Engine**: Deducts stock, generates invoices, creates payment records, and logs audit events dynamically.
- **MERN Concept Inspector**: Interactive popover drawer on every view displaying backend schemas, controllers, aggregations, and React hooks.
- **Preset User Switcher**: One-click quick login as **John Admin**, **Sarah Manager**, or **David User**.

## Getting Started

### 1. Seed Database
```bash
npm run seed
```

### 2. Start Application
```bash
npm run dev
```

App URLs:
- **Frontend SPA**: `http://localhost:5173/`
- **Backend API**: `http://localhost:5050/api`
