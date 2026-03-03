/**
 * Seed Script - Populates the database with sample data.
 * Run: node seed.js
 *
 * Creates: Warehouses, Sellers, Products, Customers
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './src/config/db.js';
import Warehouse from './src/models/Warehouse.js';
import Seller from './src/models/Seller.js';
import Product from './src/models/Product.js';
import Customer from './src/models/Customer.js';

const seed = async () => {
    await connectDB();

    // Clear existing data
    await Promise.all([
        Warehouse.deleteMany({}),
        Seller.deleteMany({}),
        Product.deleteMany({}),
        Customer.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // ── Warehouses ────────────────────────────────────────────────────────────
    const warehouses = await Warehouse.insertMany([
        {
            warehouseId: 'WH-001',
            name: 'BLR_Warehouse',
            location: { lat: 12.99999, lng: 37.923273 },
            address: { city: 'Bangalore', state: 'Karnataka', pincode: '560001' },
            contactPhone: '080-12345678',
            contactEmail: 'blr@kirana-market.com',
            capacityCubicMeter: 5000,
            isOperational: true,
            operatingHours: 'Mon-Sat 8AM-8PM',
        },
        {
            warehouseId: 'WH-002',
            name: 'MUMB_Warehouse',
            location: { lat: 11.99999, lng: 27.923273 },
            address: { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
            contactPhone: '022-12345678',
            contactEmail: 'mumb@kirana-market.com',
            capacityCubicMeter: 8000,
            isOperational: true,
            operatingHours: 'Mon-Sun 6AM-10PM',
        },
        {
            warehouseId: 'WH-003',
            name: 'DEL_Warehouse',
            location: { lat: 28.6139, lng: 77.209 },
            address: { city: 'Delhi', state: 'Delhi', pincode: '110001' },
            contactPhone: '011-12345678',
            contactEmail: 'del@kirana-market.com',
            capacityCubicMeter: 10000,
            isOperational: true,
            operatingHours: 'Mon-Sat 7AM-9PM',
        },
    ]);
    console.log(`✅ Created ${warehouses.length} warehouses`);

    // ── Sellers ───────────────────────────────────────────────────────────────
    const sellers = await Seller.insertMany([
        {
            sellerId: 'SEL-001',
            companyName: 'Nestle India Ltd',
            contactPerson: 'Ramesh Kumar',
            phone: '9800000001',
            email: 'ramesh@nestle.in',
            location: { lat: 12.5, lng: 35.5 },
            address: { city: 'Bangalore', state: 'Karnataka', pincode: '560010' },
            gstNumber: '29AABCN1234K1ZX',
            isVerified: true,
            rating: 4.5,
            isActive: true,
        },
        {
            sellerId: 'SEL-002',
            companyName: 'India Rice Mills',
            contactPerson: 'Suresh Patel',
            phone: '9800000002',
            email: 'suresh@ricemills.in',
            location: { lat: 22.5, lng: 72.5 },
            address: { city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' },
            gstNumber: '24AABCI1234K1ZX',
            isVerified: true,
            rating: 4.2,
            isActive: true,
        },
        {
            sellerId: 'SEL-003',
            companyName: 'Pure Sugar Co',
            contactPerson: 'Amit Sharma',
            phone: '9800000003',
            email: 'amit@puresugar.in',
            location: { lat: 18.5, lng: 73.8 },
            address: { city: 'Pune', state: 'Maharashtra', pincode: '411001' },
            gstNumber: '27AABCP1234K1ZX',
            isVerified: false,
            rating: 3.8,
            isActive: true,
        },
    ]);
    console.log(`✅ Created ${sellers.length} sellers`);

    // ── Products ──────────────────────────────────────────────────────────────
    const products = await Product.insertMany([
        {
            productId: 'PROD-001',
            sellerId: 'SEL-001',
            name: 'Maggi 500g Packet',
            description: 'Nestle Maggi 2-minute noodles, 500g pack',
            category: 'snacks',
            sellingPrice: 10,
            mrp: 12,
            attributes: {
                weightKg: 0.5,
                dimensionCm: { length: 10, width: 10, height: 10 },
            },
            sku: 'NST-MAG-500',
            stockQuantity: 1000,
            unit: 'piece',
            isActive: true,
        },
        {
            productId: 'PROD-002',
            sellerId: 'SEL-002',
            name: 'Rice Bag 10Kg',
            description: 'Premium Basmati Rice, 10kg bag',
            category: 'grocery',
            sellingPrice: 500,
            mrp: 550,
            attributes: {
                weightKg: 10,
                dimensionCm: { length: 100, width: 80, height: 50 },
            },
            sku: 'IRM-RICE-10',
            stockQuantity: 500,
            unit: 'bag',
            isActive: true,
        },
        {
            productId: 'PROD-003',
            sellerId: 'SEL-003',
            name: 'Sugar Bag 25kg',
            description: 'Refined white sugar, 25kg sack',
            category: 'grocery',
            sellingPrice: 700,
            mrp: 750,
            attributes: {
                weightKg: 25,
                dimensionCm: { length: 100, width: 90, height: 60 },
            },
            sku: 'PSC-SUG-25',
            stockQuantity: 200,
            unit: 'bag',
            isActive: true,
        },
    ]);
    console.log(`✅ Created ${products.length} products`);

    // ── Customers (Kirana Stores) ─────────────────────────────────────────────
    const customers = await Customer.insertMany([
        {
            customerId: 'CUST-123',
            storeName: 'Shree Kirana Store',
            ownerName: 'Shree Ramnath',
            phone: '9847000001',
            email: 'shree.kirana@gmail.com',
            location: { lat: 11.232, lng: 23.445495 },
            address: { street: '12 Main Bazaar', city: 'Mysore', state: 'Karnataka', pincode: '570001' },
            gstNumber: '29AABCS1234K1ZX',
            isActive: true,
            creditLimit: 50000,
        },
        {
            customerId: 'CUST-124',
            storeName: 'Andheri Mini Mart',
            ownerName: 'Ravi Kapoor',
            phone: '9101000002',
            email: 'andheri.mart@gmail.com',
            location: { lat: 17.232, lng: 33.445495 },
            address: { street: '45 Station Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400053' },
            gstNumber: '27AABCA1234K1ZX',
            isActive: true,
            creditLimit: 100000,
        },
        {
            customerId: 'CUST-125',
            storeName: 'Delhi Dukaan',
            ownerName: 'Mohan Lal',
            phone: '9300000003',
            email: 'delhi.dukaan@gmail.com',
            location: { lat: 28.6, lng: 77.2 },
            address: { street: '8 Chandni Chowk', city: 'Delhi', state: 'Delhi', pincode: '110006' },
            gstNumber: '07AABCD1234K1ZX',
            isActive: true,
            creditLimit: 75000,
        },
    ]);
    console.log(`✅ Created ${customers.length} customers`);

    console.log('\n🎉 Seed completed! Use these IDs to test the APIs:');
    console.log('─────────────────────────────────────────────────');
    console.log('Sellers:    SEL-001, SEL-002, SEL-003');
    console.log('Products:   PROD-001 (0.5kg), PROD-002 (10kg), PROD-003 (25kg)');
    console.log('Customers:  CUST-123, CUST-124, CUST-125');
    console.log('Warehouses: WH-001, WH-002, WH-003');
    console.log('\n📡 Sample API Calls:');
    console.log('GET  /api/v1/warehouse/nearest?sellerId=SEL-001&productId=PROD-001');
    console.log('GET  /api/v1/shipping-charge?warehouseId=WH-001&customerId=CUST-123&productId=PROD-001&deliverySpeed=standard');
    console.log('POST /api/v1/shipping-charge/calculate  body: { sellerId, customerId, productId, deliverySpeed }');

    await mongoose.connection.close();
};

seed().catch(async (err) => {
    console.error('Seed failed:', err);
    await mongoose.connection.close();
    process.exit(1);
});