const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/enterprise_db';

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for Seeding');

    const db = mongoose.connection.db;

    // Remove existing collections
    const collections = await db.listCollections().toArray();
    for (const collection of collections) {
      await db.dropCollection(collection.name);
    }
    console.log('Old database data cleared');

    // =========================
    // PERMISSIONS
    // =========================
    const permissions = await db.collection('permissions').insertMany([
      { name: 'CREATE_USER', description: 'Create users' },
      { name: 'READ_USER', description: 'View users' },
      { name: 'UPDATE_USER', description: 'Update users' },
      { name: 'DELETE_USER', description: 'Delete users' },
      { name: 'CREATE_ORDER', description: 'Create orders' },
      { name: 'READ_ORDER', description: 'View orders' },
      { name: 'UPDATE_ORDER', description: 'Update orders' },
      { name: 'DELETE_ORDER', description: 'Delete orders' },
      { name: 'MANAGE_INVENTORY', description: 'Manage inventory' }
    ]);
    console.log('Permissions created');

    // =========================
    // ROLES
    // =========================
    const adminPermissions = Object.values(permissions.insertedIds);

    const roles = await db.collection('roles').insertMany([
      {
        name: 'ADMIN',
        description: 'System administrator',
        permissionIds: adminPermissions
      },
      {
        name: 'MANAGER',
        description: 'Business manager',
        permissionIds: adminPermissions.slice(4)
      },
      {
        name: 'USER',
        description: 'Normal application user',
        permissionIds: adminPermissions.slice(4, 6)
      }
    ]);
    console.log('Roles created');

    // =========================
    // USERS (Hashed passwords)
    // =========================
    const defaultPasswordHash = await bcrypt.hash('password123', 10);

    const users = await db.collection('users').insertMany([
      {
        name: 'John Admin',
        email: 'admin@enterprise.com',
        password: defaultPasswordHash,
        roleId: roles.insertedIds[0],
        status: 'ACTIVE',
        createdAt: new Date()
      },
      {
        name: 'Sarah Manager',
        email: 'manager@enterprise.com',
        password: defaultPasswordHash,
        roleId: roles.insertedIds[1],
        status: 'ACTIVE',
        createdAt: new Date()
      },
      {
        name: 'David User',
        email: 'user@enterprise.com',
        password: defaultPasswordHash,
        roleId: roles.insertedIds[2],
        status: 'ACTIVE',
        createdAt: new Date()
      }
    ]);
    console.log('Users created');

    // =========================
    // CUSTOMERS
    // =========================
    const customers = await db.collection('customers').insertMany([
      {
        customerNumber: 'CUS-10001',
        name: 'ABC Technologies',
        email: 'contact@abc.com',
        phone: '+91-9876543210',
        type: 'BUSINESS',
        status: 'ACTIVE',
        address: {
          city: 'Bangalore',
          state: 'Karnataka',
          country: 'India',
          pincode: '560001'
        },
        createdAt: new Date()
      },
      {
        customerNumber: 'CUS-10002',
        name: 'XYZ Solutions',
        email: 'contact@xyz.com',
        phone: '+91-9876543211',
        type: 'BUSINESS',
        status: 'ACTIVE',
        address: {
          city: 'Mumbai',
          state: 'Maharashtra',
          country: 'India',
          pincode: '400001'
        },
        createdAt: new Date()
      },
      {
        customerNumber: 'CUS-10003',
        name: 'Nexus Innovations',
        email: 'info@nexus.io',
        phone: '+91-9876543212',
        type: 'BUSINESS',
        status: 'ACTIVE',
        address: {
          city: 'Hyderabad',
          state: 'Telangana',
          country: 'India',
          pincode: '500081'
        },
        createdAt: new Date()
      }
    ]);
    console.log('Customers created');

    // =========================
    // CATEGORIES
    // =========================
    const categories = await db.collection('categories').insertMany([
      {
        name: 'Laptops',
        description: 'Business laptops & Workstations'
      },
      {
        name: 'Monitors',
        description: 'UltraSharp Computer monitors'
      },
      {
        name: 'Accessories',
        description: 'Computer peripherals & dockings'
      }
    ]);
    console.log('Categories created');

    // =========================
    // PRODUCTS
    // =========================
    const products = await db.collection('products').insertMany([
      {
        sku: 'LAP-001',
        name: 'Dell Latitude 7450',
        categoryId: categories.insertedIds[0],
        brand: 'Dell',
        price: 120000,
        costPrice: 95000,
        taxRate: 18,
        status: 'ACTIVE',
        createdAt: new Date()
      },
      {
        sku: 'LAP-002',
        name: 'MacBook Pro 16',
        categoryId: categories.insertedIds[0],
        brand: 'Apple',
        price: 250000,
        costPrice: 210000,
        taxRate: 18,
        status: 'ACTIVE',
        createdAt: new Date()
      },
      {
        sku: 'MON-001',
        name: 'Dell UltraSharp 27',
        categoryId: categories.insertedIds[1],
        brand: 'Dell',
        price: 55000,
        costPrice: 40000,
        taxRate: 18,
        status: 'ACTIVE',
        createdAt: new Date()
      },
      {
        sku: 'ACC-001',
        name: 'Logitech MX Master 3S',
        categoryId: categories.insertedIds[2],
        brand: 'Logitech',
        price: 9990,
        costPrice: 6500,
        taxRate: 18,
        status: 'ACTIVE',
        createdAt: new Date()
      }
    ]);
    console.log('Products created');

    // =========================
    // WAREHOUSES
    // =========================
    const warehouses = await db.collection('warehouses').insertMany([
      {
        code: 'WH-BLR-01',
        name: 'Bangalore Warehouse',
        city: 'Bangalore',
        state: 'Karnataka',
        capacity: 10000,
        status: 'ACTIVE'
      },
      {
        code: 'WH-MUM-01',
        name: 'Mumbai Warehouse',
        city: 'Mumbai',
        state: 'Maharashtra',
        capacity: 15000,
        status: 'ACTIVE'
      }
    ]);
    console.log('Warehouses created');

    // =========================
    // STOCK
    // =========================
    await db.collection('stocks').insertMany([
      {
        productId: products.insertedIds[0],
        warehouseId: warehouses.insertedIds[0],
        availableQuantity: 100,
        reservedQuantity: 10,
        reorderLevel: 20,
        updatedAt: new Date()
      },
      {
        productId: products.insertedIds[1],
        warehouseId: warehouses.insertedIds[0],
        availableQuantity: 50,
        reservedQuantity: 5,
        reorderLevel: 10,
        updatedAt: new Date()
      },
      {
        productId: products.insertedIds[2],
        warehouseId: warehouses.insertedIds[1],
        availableQuantity: 200,
        reservedQuantity: 20,
        reorderLevel: 30,
        updatedAt: new Date()
      },
      {
        productId: products.insertedIds[3],
        warehouseId: warehouses.insertedIds[0],
        availableQuantity: 150,
        reservedQuantity: 15,
        reorderLevel: 25,
        updatedAt: new Date()
      }
    ]);
    console.log('Stock created');

    // =========================
    // ORDERS
    // =========================
    const orders = await db.collection('orders').insertMany([
      {
        orderNumber: 'ORD-100001',
        customerId: customers.insertedIds[0],
        items: [
          {
            productId: products.insertedIds[0],
            quantity: 2,
            unitPrice: 120000,
            total: 240000
          }
        ],
        subtotal: 240000,
        tax: 43200,
        discount: 5000,
        shipping: 500,
        grandTotal: 278700,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        createdAt: new Date()
      },
      {
        orderNumber: 'ORD-100002',
        customerId: customers.insertedIds[1],
        items: [
          {
            productId: products.insertedIds[2],
            quantity: 3,
            unitPrice: 55000,
            total: 165000
          }
        ],
        subtotal: 165000,
        tax: 29700,
        discount: 0,
        shipping: 500,
        grandTotal: 195200,
        status: 'PROCESSING',
        paymentStatus: 'PENDING',
        createdAt: new Date()
      }
    ]);
    console.log('Orders created');

    // =========================
    // PAYMENTS
    // =========================
    await db.collection('payments').insertMany([
      {
        transactionId: 'TXN-100001',
        orderId: orders.insertedIds[0],
        customerId: customers.insertedIds[0],
        amount: 278700,
        currency: 'INR',
        method: 'CREDIT_CARD',
        status: 'SUCCESS',
        createdAt: new Date()
      },
      {
        transactionId: 'TXN-100002',
        orderId: orders.insertedIds[1],
        customerId: customers.insertedIds[1],
        amount: 195200,
        currency: 'INR',
        method: 'BANK_TRANSFER',
        status: 'PENDING',
        createdAt: new Date()
      }
    ]);
    console.log('Payments created');

    // =========================
    // INVOICES
    // =========================
    await db.collection('invoices').insertMany([
      {
        invoiceNumber: 'INV-100001',
        orderId: orders.insertedIds[0],
        customerId: customers.insertedIds[0],
        amount: 278700,
        status: 'PAID',
        invoiceDate: new Date()
      },
      {
        invoiceNumber: 'INV-100002',
        orderId: orders.insertedIds[1],
        customerId: customers.insertedIds[1],
        amount: 195200,
        status: 'PENDING',
        invoiceDate: new Date()
      }
    ]);
    console.log('Invoices created');

    // =========================
    // SHIPMENTS
    // =========================
    await db.collection('shipments').insertMany([
      {
        trackingNumber: 'TRK-100001',
        orderId: orders.insertedIds[0],
        warehouseId: warehouses.insertedIds[0],
        carrier: 'DHL',
        status: 'SHIPPED',
        estimatedDelivery: new Date(Date.now() + 5 * 86400000),
        createdAt: new Date()
      },
      {
        trackingNumber: 'TRK-100002',
        orderId: orders.insertedIds[1],
        warehouseId: warehouses.insertedIds[1],
        carrier: 'FedEx',
        status: 'PROCESSING',
        estimatedDelivery: new Date(Date.now() + 7 * 86400000),
        createdAt: new Date()
      }
    ]);
    console.log('Shipments created');

    // =========================
    // AUDIT LOGS
    // =========================
    await db.collection('auditLogs').insertMany([
      {
        userId: users.insertedIds[0],
        action: 'CREATE_ORDER',
        entity: 'ORDER',
        entityId: orders.insertedIds[0],
        timestamp: new Date()
      },
      {
        userId: users.insertedIds[1],
        action: 'UPDATE_ORDER',
        entity: 'ORDER',
        entityId: orders.insertedIds[1],
        timestamp: new Date()
      }
    ]);
    console.log('Audit logs created');

    console.log('\nEnterprise database created successfully!');
    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('Database creation failed:', error);
    process.exit(1);
  }
}

seedDatabase();
